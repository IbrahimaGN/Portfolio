import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Skill } from '../../core/models/portfolio.models';
import { CATEGORIES_COMPETENCES } from '../../core/constants/categories';
import { libelleNiveau } from '../../core/constants/niveaux';

interface GroupeCompetences {
  categorie: string;
  competences: Skill[];
}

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

  // Compétences regroupées par catégorie, dans l'ordre des onglets
  groupes: GroupeCompetences[] = [];

  readonly libelleNiveau = libelleNiveau;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills(): void {
    this.loading = true;
    this.horsLigne = false;
    this.api.getPublicSkills().subscribe({
      next: res => {
        // Réponse valide, même vide : on affiche la base telle quelle (état vide si aucune compétence).
        // Les compétences de repli sont réservées à un serveur injoignable ou en erreur.
        if (res.success) {
          this.skills = res.data ?? [];
        } else {
          this.skills = this.getDefaultSkills();
          this.horsLigne = true;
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

  // Clé de regroupement : « Frontend », « frontend » et « Frontend » avec espaces forment un seul groupe
  private cle(categorie?: string): string {
    return (categorie ?? '').trim().toLowerCase();
  }

  // Onglets de filtre : seulement les catégories qui ont au moins une compétence, sans doublon de casse
  // (ordre de la liste commune, puis les catégories inconnues dans leur première graphie rencontrée)
  private majCategories(): void {
    const presentes = new Map<string, string>();
    for (const skill of this.skills) {
      const cle = this.cle(skill.category);
      if (cle && !presentes.has(cle)) presentes.set(cle, skill.category.trim());
    }
    const connues = CATEGORIES_COMPETENCES.filter(c => presentes.has(this.cle(c)));
    const clesConnues = new Set(connues.map(c => this.cle(c)));
    const autres = [...presentes].filter(([cle]) => !clesConnues.has(cle)).map(([, libelle]) => libelle);
    this.categories = ['Tous', ...connues, ...autres];
    if (!this.categories.includes(this.selectedCategory)) {
      this.selectedCategory = 'Tous';
    }
    this.majGroupes();
  }

  choisirCategorie(categorie: string): void {
    this.selectedCategory = categorie;
    this.majGroupes();
  }

  private majGroupes(): void {
    const categories = this.selectedCategory === 'Tous' ? this.categories.slice(1) : [this.selectedCategory];
    this.groupes = categories
      .map(categorie => ({
        categorie,
        competences: this.skills.filter(s => this.cle(s.category) === this.cle(categorie))
      }))
      .filter(g => g.competences.length > 0);
  }

  getDefaultSkills(): Skill[] {
    return [
      // Business Intelligence & Data Analysis
      { name: 'Power BI (DAX, Power Query)', category: 'Business Intelligence', level: 98, featured: true },
      { name: 'Tableau et Looker Studio', category: 'Business Intelligence', level: 88, featured: true },
      { name: 'Analyse exploratoire (EDA) et KPI', category: 'Data Analysis', level: 95, featured: true },
      { name: 'Data storytelling et reporting CODIR', category: 'Data Analysis', level: 92, featured: false },
      { name: 'Microsoft Excel (VBA, Power Pivot)', category: 'Data Analysis', level: 95, featured: false },

      // Data Science & IA
      { name: 'Python (Pandas, NumPy, Scikit-learn)', category: 'Data Science & IA', level: 95, featured: true },
      { name: 'Machine learning et deep learning (TF/Keras)', category: 'Data Science & IA', level: 82, featured: true },
      { name: 'Data visualisation (Plotly, Matplotlib, Seaborn)', category: 'Data Science & IA', level: 92, featured: false },

      // Data Engineering & Bases de données
      { name: 'PostgreSQL et MySQL', category: 'Database', level: 92, featured: true },
      { name: 'Pipelines ETL / ELT (Talend OS)', category: 'Data Engineering', level: 88, featured: true },
      { name: 'Oracle, MongoDB et Neo4j', category: 'Database', level: 80, featured: false },
      { name: 'ELK Stack (Elasticsearch, Logstash, Kibana)', category: 'Data Engineering', level: 78, featured: false },

      // Full Stack Web & Mobile
      { name: 'Angular / TypeScript', category: 'Frontend', level: 90, featured: true },
      { name: 'React / Next.js', category: 'Frontend', level: 85, featured: true },
      { name: 'Node.js / Express.js', category: 'Backend', level: 90, featured: true },
      { name: 'API REST et WebSockets', category: 'Backend', level: 88, featured: false },

      // DevOps
      { name: 'Docker et conteneurisation', category: 'DevOps', level: 85, featured: true },
      { name: 'Git, GitHub et CI/CD (Actions)', category: 'DevOps', level: 90, featured: false }
    ];
  }
}
