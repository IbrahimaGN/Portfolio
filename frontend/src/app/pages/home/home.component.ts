import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile, Project, Skill } from '../../core/models/portfolio.models';
import { lienWhatsApp } from '../../core/constants/contact';
import { libelleNiveau } from '../../core/constants/niveaux';
import { ImageResponsive, LARGEURS_PHOTO, TAILLES_PHOTO, imageResponsive } from '../../core/utils/images';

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
  // Profil de repli, affiché dès le premier rendu puis remplacé par celui de l'API (ou du cache local).
  // À GARDER À JOUR : copie exacte du profil publié (GET /api/profile), champs affichés compris (métier,
  // statut, présentation avec ses sauts de ligne, photo, CV, liens). S'il diffère du profil publié,
  // l'ouverture change de hauteur à l'arrivée des données (décalage de mise en page, CLS) à la première visite.
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Data analyst et Développeur full stack junior',
    bio: 'Je suis data analyst à Dakar, chargé de la prévision et de la performance commerciale chez SOBOA.\n\n'
      + 'Chez Sonatel, j\'ai conçu des tableaux de bord Power BI pour le CODIR et automatisé des reportings opérationnels, '
      + 'ce qui a réduit de 80 % les traitements manuels. Je construis aussi les flux de données qui les alimentent (SQL, Python, ETL).\n\n'
      + 'À côté de la data, je développe des applications web avec Angular, Node.js, FastAPI et PostgreSQL, '
      + 'et j\'anime des formations en data analytics chez GOMYCODE.',
    avatarUrl: 'https://res.cloudinary.com/dklavbbkb/image/upload/v1795820982/portfolio_assets/kecxropskmjdgjkxhyw8.jpg',
    cvUrl: 'https://res.cloudinary.com/dklavbbkb/image/upload/v1796028778/portfolio_assets/wysu0euny74xyfiqalrh.pdf',
    email: 'gningkhalilo49@gmail.com',
    phone: '+221 78 518 75 05',
    location: 'Dakar, Sénégal',
    githubUrl: 'https://github.com/IbrahimaGN',
    linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue',
    status: 'Ouvert aux missions en data, BI et développement web'
  };

  featuredProjects: Project[] = [];
  featuredSkills: Skill[] = [];
  // Technologies du bandeau défilant : outils des projets publiés, les plus fréquents d'abord
  technologies: string[] = [];
  defilementEnPause = false;

  // Chiffres réels, comptés dans les données reçues de l'API (rien n'est affiché sans elles)
  nombreProjets: number | null = null;
  nombreCompetences: number | null = null;
  nombreExperiences: number | null = null;
  // La bande de chiffres n'est remplie qu'une fois les trois requêtes terminées ; d'ici là, sa place
  // est réservée par un squelette. Ensemble et non compteur : une requête servie par le cache local
  // puis par le réseau émet deux fois, mais ne compte qu'une fois.
  private requetesTerminees = new Set<'projets' | 'competences' | 'experiences'>();

  // Chargements en cours : la place des données attendues est réservée (pas de décalage à leur arrivée).
  // Avec une réponse en cache local, ils se terminent avant le premier rendu : aucun squelette affiché.
  chargementProjets = true;
  chargementCompetences = true;
  // Nombre de squelettes (premières visites seulement, sans cache) : trois chiffres, trois cartes
  // projet, neuf compétences, le maximum affiché (dix compétences sont en avant aujourd'hui)
  readonly squelettesChiffres = [0, 1, 2];
  readonly squelettesProjets = [0, 1, 2];
  readonly squelettesCompetences = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  // Photo : variantes redimensionnées, recalculées seulement quand l'adresse change
  readonly taillesPhoto = TAILLES_PHOTO;
  private photoCalculee: { url?: string; image: ImageResponsive } | null = null;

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
    this.api.getPublicProfile().subscribe({
      next: res => {
        if (res.success && res.data) this.profile = res.data;
      },
      error: () => this.erreurProfil = true
    });

    this.api.getPublicProjects().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreProjets = res.data.length;
          this.technologies = this.technologiesDe(res.data);
          this.featuredProjects = res.data.filter(p => p.featured).slice(0, 3);
          if (this.featuredProjects.length === 0) {
            this.featuredProjects = res.data.slice(0, 3);
          }
        }
        this.chargementProjets = false;
        this.terminer('projets');
      },
      error: () => {
        this.erreurProjets = true;
        this.chargementProjets = false;
        this.terminer('projets');
      }
    });

    this.api.getPublicSkills().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreCompetences = res.data.length;
          this.featuredSkills = res.data.filter(s => s.featured).slice(0, 9);
          if (this.featuredSkills.length === 0) {
            this.featuredSkills = res.data.slice(0, 9);
          }
        }
        this.chargementCompetences = false;
        this.terminer('competences');
      },
      error: () => {
        this.erreurCompetences = true;
        this.chargementCompetences = false;
        this.terminer('competences');
      }
    });

    // Les formations sont enregistrées comme des expériences de type « Education » : exclues du compte
    this.api.getPublicExperiences().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nombreExperiences = res.data.filter(e => e.type !== 'Education').length;
        }
        this.terminer('experiences');
      },
      error: () => {
        this.nombreExperiences = null;
        this.terminer('experiences');
      }
    });
  }

  // Outils cités dans les projets, sans doublon de casse, classés par nombre de projets (16 au plus)
  private technologiesDe(projets: Project[]): string[] {
    const compte = new Map<string, { libelle: string; n: number }>();
    for (const projet of projets) {
      for (const tag of projet.tags ?? []) {
        const libelle = tag.trim();
        const cle = libelle.toLowerCase();
        if (!cle) continue;
        const entree = compte.get(cle);
        if (entree) entree.n++;
        else compte.set(cle, { libelle, n: 1 });
      }
    }
    return [...compte.values()]
      .sort((a, b) => b.n - a.n || a.libelle.localeCompare(b.libelle, 'fr'))
      .slice(0, 16)
      .map(entree => entree.libelle);
  }

  // Largeur réservée au compteur animé : autant de chiffres que la valeur finale (chiffres tabulaires)
  largeurChiffre(valeur: number): string {
    return String(valeur).length + 'ch';
  }

  private terminer(requete: 'projets' | 'competences' | 'experiences'): void {
    this.requetesTerminees.add(requete);
  }

  // Texte de la zone role="status" : annonce le chargement, puis se vide
  get annonceChargement(): string {
    return this.chargementProjets || this.chargementCompetences ? 'Chargement des projets et des compétences…' : '';
  }

  get photo(): ImageResponsive {
    const url = this.profile?.avatarUrl;
    if (!this.photoCalculee || this.photoCalculee.url !== url) {
      this.photoCalculee = { url, image: imageResponsive(url, LARGEURS_PHOTO, 320) };
    }
    return this.photoCalculee.image;
  }

  // Bande de chiffres en attente des trois requêtes : son squelette occupe déjà sa place
  get chiffresEnAttente(): boolean {
    return this.requetesTerminees.size < 3;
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
    if (this.chiffresEnAttente) return liste;
    if (this.nombreProjets) liste.push({ valeur: this.nombreProjets, libelle: 'Projets' });
    if (this.nombreCompetences) liste.push({ valeur: this.nombreCompetences, libelle: 'Compétences' });
    if (this.nombreExperiences) liste.push({ valeur: this.nombreExperiences, libelle: 'Expériences' });
    return liste;
  }

  downloadCv(): void {
    this.api.downloadCv(this.profile?.cvUrl, 'CV_Ibrahima_GNINGUE.pdf');
  }
}
