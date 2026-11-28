import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Skill } from '../../core/models/portfolio.models';
import { CATEGORIES_COMPETENCES } from '../../core/constants/categories';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SkillsComponent implements OnInit {
  skills: Skill[] = [];
  categories: string[] = ['Tous', ...CATEGORIES_COMPETENCES];
  selectedCategory = 'Tous';
  loading = true;
  // API injoignable : on affiche les compétences de repli, signalées comme contenu hors ligne
  horsLigne = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills(): void {
    this.loading = true;
    this.horsLigne = false;
    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.skills = res.data;
        } else {
          this.skills = this.getDefaultSkills();
          this.horsLigne = !res.success;
        }
        this.majCategories();
        this.loading = false;
      },
      error: () => {
        this.skills = this.getDefaultSkills();
        this.horsLigne = true;
        this.majCategories();
        this.loading = false;
      }
    });
  }

  // Onglets de filtre : seulement les catégories qui ont au moins une compétence
  private majCategories(): void {
    const presentes = new Set(this.skills.map(s => s.category).filter(Boolean));
    const connues = CATEGORIES_COMPETENCES.filter(c => presentes.has(c));
    const autres = [...presentes].filter(c => !(CATEGORIES_COMPETENCES as readonly string[]).includes(c));
    this.categories = ['Tous', ...connues, ...autres];
    if (!this.categories.includes(this.selectedCategory)) {
      this.selectedCategory = 'Tous';
    }
  }

  getDefaultSkills(): Skill[] {
    return [
      // Business Intelligence & Data Analysis
      { name: 'Power BI (DAX, Power Query)', category: 'Business Intelligence', level: 98, featured: true },
      { name: 'Tableau & Looker Studio', category: 'Business Intelligence', level: 88, featured: true },
      { name: 'Analyse Exploratoire (EDA) & KPIs', category: 'Data Analysis', level: 95, featured: true },
      { name: 'Data Storytelling & Reporting CODIR', category: 'Data Analysis', level: 92, featured: false },
      { name: 'Microsoft Excel (VBA, Power Pivot)', category: 'Data Analysis', level: 95, featured: false },

      // Data Science & IA
      { name: 'Python (Pandas, NumPy, Scikit-learn)', category: 'Data Science & IA', level: 95, featured: true },
      { name: 'Machine Learning & Deep Learning (TF/Keras)', category: 'Data Science & IA', level: 82, featured: true },
      { name: 'Data Visualisation (Plotly, Matplotlib, Seaborn)', category: 'Data Science & IA', level: 92, featured: false },

      // Data Engineering & Bases de données
      { name: 'PostgreSQL & MySQL', category: 'Database', level: 92, featured: true },
      { name: 'Pipelines ETL / ELT (Talend OS)', category: 'Data Engineering', level: 88, featured: true },
      { name: 'Oracle, MongoDB & Neo4j', category: 'Database', level: 80, featured: false },
      { name: 'ELK Stack (Elasticsearch, Logstash, Kibana)', category: 'Data Engineering', level: 78, featured: false },

      // Full Stack Web & Mobile
      { name: 'Angular / TypeScript', category: 'Frontend', level: 90, featured: true },
      { name: 'React / Next.js', category: 'Frontend', level: 85, featured: true },
      { name: 'Node.js / Express.js', category: 'Backend', level: 90, featured: true },
      { name: 'REST APIs & WebSockets', category: 'Backend', level: 88, featured: false },

      // DevOps
      { name: 'Docker & Conteneurisation', category: 'DevOps', level: 85, featured: true },
      { name: 'Git, GitHub & CI/CD Actions', category: 'DevOps', level: 90, featured: false }
    ];
  }

  get filteredSkills(): Skill[] {
    if (this.selectedCategory === 'Tous') {
      return this.skills;
    }
    return this.skills.filter(s => s.category?.toLowerCase() === this.selectedCategory.toLowerCase());
  }

  getLevelLabel(level: number): string {
    if (level >= 90) return 'Expert';
    if (level >= 75) return 'Avancé';
    if (level >= 60) return 'Intermédiaire';
    return 'Notions';
  }
}
