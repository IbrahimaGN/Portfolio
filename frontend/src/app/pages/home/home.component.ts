import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile, Project, Skill, Experience } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class HomeComponent implements OnInit {
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Développeur Full Stack & Data Specialist',
    bio: 'Data Analyst & Développeur Full Stack spécialisé en Business Intelligence (Power BI, DAX, SQL, Python), ingénierie de données (ETL), Machine Learning et architectures web modernes (Angular, Node.js, PostgreSQL). Transforme les données complexes en indicateurs stratégiques et conçoit des solutions logicielles scalables.',
    email: 'gningkhalilo49@gmail.com',
    phone: '+221 78 518 75 05',
    location: 'Dakar, Sénégal',
    githubUrl: 'https://github.com/IbrahimaGN',
    linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue',
    status: 'Disponible pour opportunités Full Stack, Data & BI'
  };

  featuredProjects: Project[] = [];
  featuredSkills: Skill[] = [];
  experiences: Experience[] = [];
  loading = true;

  // Échecs de chargement signalés à l'écran (au lieu de sections vides silencieuses)
  erreurProfil = false;
  erreurProjets = false;
  erreurCompetences = false;

  stats = [
    { value: '4+', label: 'Années d’Expérience & Projets', icon: 'fa-solid fa-chart-line' },
    { value: '20+', label: 'Dashboards BI & Apps Web', icon: 'fa-solid fa-layer-group' },
    { value: '80%', label: 'Gain d’Automatisation ETL', icon: 'fa-solid fa-bolt' },
    { value: '15+', label: 'Technologies & Outils Maîtrisés', icon: 'fa-solid fa-code' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    // Load Profile
    this.api.getProfile().subscribe({
      next: res => { 
        if (res.success && res.data) this.profile = res.data; 
      },
      error: () => this.erreurProfil = true
    });

    // Load Featured Projects
    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.featuredProjects = res.data.filter(p => p.featured).slice(0, 3);
          if (this.featuredProjects.length === 0) {
            this.featuredProjects = res.data.slice(0, 3);
          }
        }
      },
      error: () => this.erreurProjets = true
    });

    // Load Featured Skills
    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.featuredSkills = res.data.filter(s => s.featured).slice(0, 8);
          if (this.featuredSkills.length === 0) {
            this.featuredSkills = res.data.slice(0, 8);
          }
        }
      },
      error: () => this.erreurCompetences = true
    });

    // Load Experiences
    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.experiences = res.data.slice(0, 3);
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  downloadCv(): void {
    this.api.downloadCv(this.profile?.cvUrl, 'CV_Ibrahima_GNINGUE.pdf');
  }
}
