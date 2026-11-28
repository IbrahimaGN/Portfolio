import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile, Project, Skill } from '../../core/models/portfolio.models';
import { lienWhatsApp } from '../../core/constants/contact';
import { libelleNiveau } from '../../core/constants/niveaux';

interface Chiffre {
  valeur: number;
  libelle: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class HomeComponent implements OnInit {
  // Profil de repli (API injoignable), remplacé par celui de l'API dès qu'il arrive
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Data analyst et développeur full stack',
    bio: 'Je construis des tableaux de bord Power BI, des pipelines de données et les applications web qui les exploitent, avec Python, SQL, Angular et Node.js.',
    email: 'gningkhalilo49@gmail.com',
    phone: '+221 78 518 75 05',
    location: 'Dakar, Sénégal',
    githubUrl: 'https://github.com/IbrahimaGN',
    linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue',
    status: 'Disponible pour un poste ou une mission en data et BI'
  };

  featuredProjects: Project[] = [];
  featuredSkills: Skill[] = [];

  // Chiffres réels, comptés dans les données reçues de l'API (rien n'est affiché sans elles)
  nombreProjets: number | null = null;
  nombreCompetences: number | null = null;
  nombreExperiences: number | null = null;
  // La bande de chiffres n'apparaît qu'une fois les trois requêtes terminées (un seul décalage de mise en page)
  private requetesTerminees = 0;

  // Échecs de chargement signalés à l'écran (au lieu de sections vides silencieuses)
  erreurProfil = false;
  erreurProjets = false;
  erreurCompetences = false;

  readonly libelleNiveau = libelleNiveau;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getProfile().subscribe({
      next: res => {
        if (res.success && res.data) this.profile = res.data;
      },
      error: () => this.erreurProfil = true
    });

    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreProjets = res.data.length;
          this.featuredProjects = res.data.filter(p => p.featured).slice(0, 3);
          if (this.featuredProjects.length === 0) {
            this.featuredProjects = res.data.slice(0, 3);
          }
        }
        this.terminer();
      },
      error: () => {
        this.erreurProjets = true;
        this.terminer();
      }
    });

    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreCompetences = res.data.length;
          this.featuredSkills = res.data.filter(s => s.featured).slice(0, 9);
          if (this.featuredSkills.length === 0) {
            this.featuredSkills = res.data.slice(0, 9);
          }
        }
        this.terminer();
      },
      error: () => {
        this.erreurCompetences = true;
        this.terminer();
      }
    });

    // Les formations sont enregistrées comme des expériences de type « Education » : exclues du compte
    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreExperiences = res.data.filter(e => e.type !== 'Education').length;
        }
        this.terminer();
      },
      error: () => {
        this.nombreExperiences = null;
        this.terminer();
      }
    });
  }

  private terminer(): void {
    this.requetesTerminees++;
  }

  get nom(): string {
    return this.profile?.fullName || 'Ibrahima GNINGUE';
  }

  get metier(): string {
    return this.profile?.title || 'Data analyst et développeur full stack';
  }

  // Initiales affichées tant qu'il n'y a pas de photo (« Ibrahima GNINGUE » -> « IG »)
  get initiales(): string {
    return this.nom.split(/\s+/).filter(Boolean).slice(0, 2).map(mot => mot[0].toUpperCase()).join('');
  }

  // Élision devant une voyelle : « Photo d'Ibrahima GNINGUE »
  private avecDe(texte: string): string {
    return (/^[aeiouyàâäéèêëîïôöùûü]/i.test(texte) ? 'd’' : 'de ') + texte;
  }

  get libellePhoto(): string {
    return 'Photo ' + this.avecDe(this.nom);
  }

  get libelleInitiales(): string {
    return 'Initiales ' + this.avecDe(this.nom) + ', photo à venir';
  }

  get lienWhatsApp(): string {
    return lienWhatsApp(this.profile?.phone);
  }

  // « Disponible pour… » : le mot est porté par l'étiquette succès, la suite est écrite à côté.
  // Un autre statut est affiché en texte simple (l'étiquette succès est réservée à « Disponible »).
  get statut(): { disponible: boolean; texte: string } | null {
    const statut = this.profile?.status?.trim();
    if (!statut) return null;
    const suite = statut.match(/^disponible\b\s*(.*)$/i);
    return suite ? { disponible: true, texte: suite[1] } : { disponible: false, texte: statut };
  }

  get chiffres(): Chiffre[] {
    const liste: Chiffre[] = [];
    if (this.requetesTerminees < 3) return liste;
    if (this.nombreProjets) liste.push({ valeur: this.nombreProjets, libelle: 'Projets' });
    if (this.nombreCompetences) liste.push({ valeur: this.nombreCompetences, libelle: 'Compétences' });
    if (this.nombreExperiences) liste.push({ valeur: this.nombreExperiences, libelle: 'Expériences' });
    return liste;
  }

  downloadCv(): void {
    this.api.downloadCv(this.profile?.cvUrl, 'CV_Ibrahima_GNINGUE.pdf');
  }
}
