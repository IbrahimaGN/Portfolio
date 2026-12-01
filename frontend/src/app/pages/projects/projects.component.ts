import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Project, lienDemo } from '../../core/models/portfolio.models';
import { CATEGORIES_PROJETS } from '../../core/constants/categories';
import { TAILLES_GALERIE, TAILLES_MODALE, imageResponsive } from '../../core/utils/images';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProjectsComponent implements OnInit, OnDestroy {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  visibleProjects: Project[] = [];

  // Deux rangées de la grille de trois colonnes
  readonly PAGE_SIZE = 6;
  // Lien de démo sans doublon avec le code (modale de détail)
  readonly lienDemo = lienDemo;
  // Cartes squelettes pendant le chargement : deux rangées, comme la première page de la liste
  readonly squelettes = Array.from({ length: this.PAGE_SIZE }, (_, i) => i);
  // Images de la modale : variantes redimensionnées (srcset) et largeurs affichées (sizes)
  readonly imageResponsive = imageResponsive;
  readonly taillesModale = TAILLES_MODALE;
  readonly taillesGalerie = TAILLES_GALERIE;
  displayCount = this.PAGE_SIZE;

  categories: string[] = ['Tous', ...CATEGORIES_PROJETS];
  selectedCategory = 'Tous';
  searchQuery = '';
  loading = true;
  // API injoignable : on affiche les projets de repli, signalés comme contenu hors ligne
  horsLigne = false;

  selectedProject: Project | null = null;

  // Modale : <dialog> natif ouvert par showModal() (focus piégé, Échap, arrière-plan inerte)
  @ViewChild('fenetre') private fenetre?: ElementRef<HTMLDialogElement>;
  @ViewChild('champRecherche') private champRecherche?: ElementRef<HTMLInputElement>;
  @ViewChild('titrePage') private titrePage?: ElementRef<HTMLHeadingElement>;
  // Message ponctuel de la zone role="status" (projet ouvert retiré par la revalidation)
  private annonceFin = '';
  // Élément qui a ouvert la modale : il reprend le focus à la fermeture
  private origineModale: HTMLElement | null = null;
  // Le voile ne ferme la modale que si le clic y a commencé (pas de fermeture en glissant depuis la fenêtre)
  private appuiSurVoile = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.bloquerDefilement(false);
  }

  // Le viewport prend le débordement de <html> (overflow-x: clip) : c'est lui qu'on bloque, pas <body>
  private bloquerDefilement(bloquer: boolean): void {
    document.documentElement.classList.toggle('defilement-bloque', bloquer);
  }

  // Onglets de filtre : seulement les catégories qui ont au moins un projet (ordre de la liste commune,
  // puis les catégories inconnues éventuellement présentes en base)
  private majCategories(): void {
    const presentes = new Set(this.projects.map(p => p.category).filter(Boolean));
    const connues = CATEGORIES_PROJETS.filter(c => presentes.has(c));
    const autres = [...presentes].filter(c => !(CATEGORIES_PROJETS as readonly string[]).includes(c));
    this.categories = ['Tous', ...connues, ...autres];
    if (!this.categories.includes(this.selectedCategory)) {
      this.selectedCategory = 'Tous';
    }
  }

  loadProjects(): void {
    this.loading = true;
    this.horsLigne = false;
    this.api.getPublicProjects().subscribe({
      next: res => {
        // Réponse valide, même vide : on affiche la base telle quelle (état vide si aucun projet).
        // Les projets de repli sont réservés à un serveur injoignable ou en erreur.
        if (res.success) {
          this.projects = res.data ?? [];
        } else {
          this.projects = this.getDefaultProjects();
          this.horsLigne = true;
        }
        this.majCategories();
        this.filterProjects();
        this.loading = false;
        // Deuxième émission (réponse réseau après le cache local) pendant que la modale est ouverte
        this.majProjetOuvert();
      },
      error: () => {
        this.projects = this.getDefaultProjects();
        this.horsLigne = true;
        this.majCategories();
        this.filterProjects();
        this.loading = false;
      }
    });
  }

  // Texte de la zone role="status" : chargement en cours, sinon message ponctuel (souvent vide).
  // Le compteur aria-live n'est pas concerné : si la revalidation ne change pas le nombre de projets,
  // son texte ne change pas et Angular ne touche pas au DOM, donc rien n'est annoncé.
  get annonce(): string {
    return this.loading ? 'Chargement des projets…' : this.annonceFin;
  }

  // Technologies d'un projet ; tolère une réponse (ou un cache) sans le champ
  etiquettesDe(projet: Project): string[] {
    return projet.tags ?? [];
  }

  // Après une revalidation, la modale affiche la version à jour du projet ouvert. Si ce projet
  // n'est plus publié, elle se ferme et le focus va au titre de la page (le bouton d'origine a disparu).
  private majProjetOuvert(): void {
    const ouvert = this.selectedProject;
    if (!ouvert) return;
    const aJour = this.projects.find(p => (ouvert.id ? p.id === ouvert.id : p.slug === ouvert.slug));
    if (aJour) {
      this.selectedProject = aJour;
      return;
    }
    this.annonceFin = 'Ce projet n’est plus publié, le détail a été fermé.';
    this.origineModale = this.titrePage?.nativeElement ?? null;
    this.closeProjectModal();
  }

  getDefaultProjects(): Project[] {
    return [
      {
        id: '1',
        title: 'Système décisionnel et dashboards CODIR Sonatel',
        slug: 'systeme-decisionnel-sonatel-codir',
        summary: 'Tableaux de bord financiers et opérationnels automatisés Power BI avec modélisation DAX et intégration multi-sources.',
        description: 'Mise en place d’une architecture décisionnelle complète pour le pilotage d’activité : modélisation de données complexes (étoile/flocon), développement d’indicateurs financiers en DAX, connexion aux bases SQL et réduction de 80% des tâches manuelles de reporting.',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Power BI', 'DAX', 'SQL', 'Python', 'Data Modeling', 'Reporting CODIR'],
        githubUrl: 'https://github.com/IbrahimaGN'
      },
      {
        id: '2',
        title: 'Analyse de satisfaction clients (CSAT / NPS)',
        slug: 'analyse-de-satisfaction-clients',
        summary: 'Analyse exploratoire de données (EDA), calcul et modélisation des scores de satisfaction client et prédiction du churn.',
        description: 'Projet d’analyse de données évaluant les retours clients : segmentation de clientèle, identification des facteurs d’insatisfaction, indicateurs CSAT, NPS et visualisations prédictives avec Python et Pandas.',
        category: 'Data Science & IA',
        featured: true,
        tags: ['Python', 'Data Analytics', 'EDA', 'Satisfaction Client', 'Pandas'],
        githubUrl: 'https://github.com/IbrahimaGN/Analyse-de-satisfaction-clients'
      },
      {
        id: '3',
        title: 'Zento Wallet, application mobile',
        slug: 'zento-wallet-app',
        summary: 'Application mobile moderne de portefeuille électronique et gestion de transactions financières développée avec Flutter & Dart.',
        description: 'Application mobile intuitive permettant la gestion de solde en temps réel, transferts d’argent sécurisés, historique de transactions détaillées et statistiques de dépenses interactives.',
        category: 'Mobile',
        featured: true,
        tags: ['Flutter', 'Dart', 'Mobile', 'FinTech', 'API REST'],
        githubUrl: 'https://github.com/IbrahimaGN/zento_wallet_app'
      },
      {
        id: '4',
        title: 'Pipeline ETL et traitement statistique avec R',
        slug: 'projet-r-etl',
        summary: 'Pipeline d’extraction, transformation et chargement (ETL) de données volumineuses avec R et ggplot2.',
        description: 'Conception d’un flux complet de traitement de données : ingestion automatisée, nettoyage statistique avec dplyr/tidyr, modélisation et restitution visuelle par graphiques statistiques avancés.',
        category: 'Data Engineering',
        featured: true,
        tags: ['R', 'ETL', 'Data Processing', 'Statistiques', 'ggplot2'],
        githubUrl: 'https://github.com/IbrahimaGN/Projet_R'
      },
      {
        id: '5',
        title: 'Structuration et conversion de données multiformats',
        slug: 'structuration-de-donnees',
        summary: 'Programme Python de conversion et standardisation de données (CSV, JSON, YAML, XML) pour pipelines data.',
        description: 'Outil d’ingénierie logicielle permettant l’interopérabilité des flux de données : parsing, validation de schéma et conversion automatique entre formats hétérogènes.',
        category: 'Data Engineering',
        featured: true,
        tags: ['Python', 'Data Engineering', 'ETL', 'JSON', 'YAML', 'XML'],
        githubUrl: 'https://github.com/IbrahimaGN/Structuration_de_donnees'
      },
      {
        id: '6',
        title: 'Automatisation de la business intelligence et des KPI',
        slug: 'business-intelligence-python',
        summary: 'Scripts d’extraction de données et calcul automatisé d’indicateurs de performance clés (KPI).',
        description: 'Mise en place de scripts analytiques pour consolider les données multi-sources et générer des indicateurs d’aide à la décision pour le pilotage d’entreprise.',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Python', 'Business Intelligence', 'Data Modeling', 'KPIs'],
        githubUrl: 'https://github.com/IbrahimaGN/Business-intelligence'
      },
      {
        id: '7',
        title: 'Dashboards et modélisation Power BI',
        slug: 'power-bi-certification-projects',
        summary: 'Collection de tableaux de bord décisionnels, modélisation en étoile et mesures DAX complexes.',
        description: 'Projets d’application pratique en Business Intelligence : élaboration de modèles de données robustes, intégration Power Query et conception de dashboards interactifs.',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Power BI', 'DAX', 'Data Visualisation', 'Reporting'],
        githubUrl: 'https://github.com/IbrahimaGN/power_bi_certification'
      },
      {
        id: '8',
        title: 'Tableaux de bord financiers et macros Excel / VBA',
        slug: 'excel-vba-certifications',
        summary: 'Modèles financiers Excel automatisés, requêtes Power Query et automatisation VBA.',
        description: 'Création d’outils d’analyse financière sous Excel : traitement de données complexes, formules matricielles, graphiques dynamiques et automatisation de tâches répétitives.',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Microsoft Excel', 'VBA', 'Power Query', 'Tableaux de bord'],
        githubUrl: 'https://github.com/IbrahimaGN/Excel_certifications'
      },
      {
        id: '9',
        title: 'Visualisation de données interactive avec D3.js',
        slug: 'd3js-dataviz',
        summary: 'Graphiques vectoriels interactifs et visualisations de données dynamiques sur mesure avec D3.js.',
        description: 'Exploration et rendu de graphiques sur mesure dans le navigateur : diagrammes animés, cartographies et représentations de flux complexes.',
        category: 'Web',
        featured: false,
        tags: ['D3.js', 'JavaScript', 'Data Visualisation', 'SVG', 'HTML5'],
        githubUrl: 'https://github.com/IbrahimaGN/D3js_viz'
      },
      {
        id: '10',
        title: 'Hotel221, plateforme et API FastAPI',
        slug: 'hotel221-fastapi',
        summary: 'API RESTful pour un système de réservation et gestion hôtelière complète.',
        description: 'Conception d’un backend performant avec FastAPI (Python), documentation Swagger OpenAPI interactive, gestion des chambres, réservations, authentification et intégration de base de données relationnelle.',
        category: 'Backend',
        featured: true,
        tags: ['FastAPI', 'Python', 'Swagger', 'PostgreSQL', 'REST API'],
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-fastapi'
      },
      {
        id: '11',
        title: 'Hotel221, frontend Angular',
        slug: 'hotel221-angular',
        summary: 'Application cliente Angular réactive pour la réservation et le suivi des séjours hôteliers.',
        description: 'Interface web moderne construite avec Angular et TypeScript, intégrant la sélection de chambres, panier dynamique, filtrage par dates et connexion fluide avec l’API FastAPI.',
        category: 'Frontend',
        featured: true,
        tags: ['Angular', 'TypeScript', 'SCSS', 'SPA', 'RxJS'],
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-tp'
      },
      {
        id: '12',
        title: 'Infrastructure cloud et DevOps AWS (Terraform / IaC)',
        slug: 'to-devops-aws',
        summary: 'Provisioning automatisé d’infrastructures cloud sur AWS avec Terraform (HCL) et CI/CD.',
        description: 'Déploiement d’architectures modulaires sécurisées : VPC, sous-réseaux, passerelles Internet, instances EC2, groupes de sécurité et pipelines d’intégration continue.',
        category: 'DevOps',
        featured: true,
        tags: ['Terraform', 'HCL', 'AWS', 'DevOps', 'CI/CD', 'Cloud'],
        githubUrl: 'https://github.com/IbrahimaGN/to-devops-aws'
      },
      {
        id: '13',
        title: 'Wallet Angular, finances personnelles',
        slug: 'projet-wallet-angular',
        summary: 'Dashboard frontend Angular de suivi budgétaire, gestion de soldes et visualisation des flux financiers.',
        description: 'Application Angular avec graphiques dynamiques, catégorisation des dépenses et revenus, alertes de budget et responsive design.',
        category: 'Frontend',
        featured: false,
        tags: ['Angular', 'TypeScript', 'FinTech', 'Dashboard'],
        githubUrl: 'https://github.com/IbrahimaGN/Projet_Wallet_angular'
      },
      {
        id: '14',
        title: 'Gestion bancaire, API FastAPI',
        slug: 'gestion-banque-fastapi',
        summary: 'API bancaire pour gestion des comptes, dépôts, retraits et historiques de transactions.',
        description: 'Backend sécurisé assurant la cohérence transactionnelle, la validation des opérations de débit/crédit et la gestion des utilisateurs avec FastAPI.',
        category: 'Backend',
        featured: false,
        tags: ['FastAPI', 'Python', 'Banque', 'SQLAlchemy'],
        githubUrl: 'https://github.com/IbrahimaGN/GestionBanqueFastAPI'
      },
      {
        id: '15',
        title: 'Gestion de stock et inventaire (FastAPI et Node Express)',
        slug: 'stock-produit-fastapi-node',
        summary: 'Système complet de gestion de stocks, catalogue produits et suivi des commandes.',
        description: 'Implémentation comparative et modulaire en Python FastAPI et Node.js Express pour la gestion de catalogue, approvisionnements et alertes de rupture de stock.',
        category: 'Fullstack',
        featured: false,
        tags: ['FastAPI', 'Node.js', 'Express', 'Inventaire', 'CRUD'],
        githubUrl: 'https://github.com/IbrahimaGN/StockProduit-FastApi'
      },
      {
        id: '16',
        title: 'Gestion d’agence immobilière',
        slug: 'gestion-agence-immobiliere',
        summary: 'Plateforme de gestion de biens immobiliers, annonces de vente/location et fiches clients.',
        description: 'Application Node.js / Express avec gestion multi-critères des logements, filtrage géographique et base de données relationnelle.',
        category: 'Fullstack',
        featured: false,
        tags: ['Node.js', 'Express', 'JavaScript', 'Immobilier'],
        githubUrl: 'https://github.com/IbrahimaGN/Gestion-agence-immobiliere'
      },
      {
        id: '17',
        title: 'FitTrackPro, suivi santé et fitness',
        slug: 'fittrackpro',
        summary: 'Application web interactive pour le suivi des séances d’entraînement, calories et objectifs sportifs.',
        description: 'Interface ergonomique pour planifier des programmes sportifs et suivre la progression des performances physiques au fil du temps.',
        category: 'Web',
        featured: false,
        tags: ['HTML5', 'CSS3', 'JavaScript', 'Fitness'],
        githubUrl: 'https://github.com/IbrahimaGN/FitTrackPro'
      },
      {
        id: '18',
        title: 'Gestion de bibliothèque et emprunts (Python / API)',
        slug: 'gestion-bibliotheque-api',
        summary: 'Système d’automatisation des emprunts, gestion du fonds documentaire et alertes retards.',
        description: 'Solutions développées en Python (Desktop & API REST) pour gérer le catalogue de livres, adhérents et statistiques d’emprunts.',
        category: 'Backend',
        featured: false,
        tags: ['Python', 'FastAPI', 'Bibliothèque', 'SQL'],
        githubUrl: 'https://github.com/IbrahimaGN/Gestion_BiblioAPI'
      },
      {
        id: '19',
        title: 'VIGIE, outil opérationnel et suivi télécoms (Sonatel)',
        slug: 'vigie-sonatel',
        summary: 'Interface de vigie horaire et supervision des KPI pour les centres de contacts.',
        description: 'Outil de suivi en temps réel des flux d’appels, indicateurs de qualité de service et dimensionnement des équipes télécoms.',
        category: 'Business Intelligence',
        featured: false,
        tags: ['HTML', 'JavaScript', 'KPIs', 'Télécoms', 'Vigie'],
        githubUrl: 'https://github.com/IbrahimaGN/VIGIE'
      }
    ];
  }

  setCategory(cat: string): void {
    this.selectedCategory = cat;
    this.displayCount = this.PAGE_SIZE; // Reset pagination on category change
    this.filterProjects();
  }

  onSearchChange(): void {
    this.displayCount = this.PAGE_SIZE; // Reset pagination on search
    this.filterProjects();
  }

  filterProjects(): void {
    let result = [...this.projects];

    if (this.selectedCategory !== 'Tous') {
      result = result.filter(p => p.category?.toLowerCase() === this.selectedCategory.toLowerCase());
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      // Champs absents tolérés (réponse ou cache local incomplet)
      result = result.filter(p =>
        (p.title ?? '').toLowerCase().includes(q) ||
        (p.summary ?? '').toLowerCase().includes(q) ||
        this.etiquettesDe(p).some(t => t.toLowerCase().includes(q))
      );
    }

    this.filteredProjects = result;
    this.updateVisible();
  }

  updateVisible(): void {
    this.visibleProjects = this.filteredProjects.slice(0, this.displayCount);
  }

  get hasMore(): boolean {
    return this.displayCount < this.filteredProjects.length;
  }

  get remainingCount(): number {
    return this.filteredProjects.length - this.displayCount;
  }

  showMore(): void {
    this.displayCount += this.PAGE_SIZE;
    this.updateVisible();
  }

  showLess(): void {
    this.displayCount = this.PAGE_SIZE;
    this.updateVisible();
    // Le CSS « prefers-reduced-motion » n'agit pas sur un défilement demandé en JavaScript
    const mouvementsReduits = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 400, behavior: mouvementsReduits ? 'auto' : 'smooth' });
  }

  // Un seul bouton « Voir plus / Voir moins » : son libellé change, le focus reste dessus
  basculerAffichage(): void {
    if (this.hasMore) {
      this.showMore();
    } else {
      this.showLess();
    }
  }

  effacerRecherche(): void {
    this.searchQuery = '';
    this.onSearchChange();
    this.champRecherche?.nativeElement.focus();
  }

  openProjectModal(project: Project, origine?: HTMLElement): void {
    this.origineModale = origine ?? (document.activeElement as HTMLElement | null);
    this.annonceFin = '';
    this.selectedProject = project;
    this.bloquerDefilement(true);
    // Le <dialog> est rendu au prochain cycle ; showModal() place le focus sur le bouton « Fermer » (autofocus)
    setTimeout(() => {
      const fenetre = this.fenetre?.nativeElement;
      if (fenetre && !fenetre.open) fenetre.showModal();
    });
  }

  // Bouton « Fermer » et voile : ferme le <dialog>, l'événement « close » fait le reste
  closeProjectModal(): void {
    const fenetre = this.fenetre?.nativeElement;
    if (fenetre?.open) {
      fenetre.close();
    } else {
      this.apresFermeture();
    }
  }

  // Événement « close » du <dialog> (bouton, voile ou touche Échap)
  apresFermeture(): void {
    if (!this.selectedProject) return;
    this.selectedProject = null;
    this.bloquerDefilement(false);
    const origine = this.origineModale;
    this.origineModale = null;
    origine?.focus();
  }

  // Le <dialog> occupe tout l'écran ; un clic sur lui-même (et non sur son contenu) touche le voile
  appuiModale(evenement: MouseEvent): void {
    this.appuiSurVoile = evenement.target === evenement.currentTarget;
  }

  clicModale(evenement: MouseEvent): void {
    if (this.appuiSurVoile && evenement.target === evenement.currentTarget) {
      this.closeProjectModal();
    }
    this.appuiSurVoile = false;
  }

  reinitialiser(): void {
    this.selectedCategory = 'Tous';
    this.searchQuery = '';
    this.displayCount = this.PAGE_SIZE;
    this.filterProjects();
    // Le bouton disparaît avec l'état vide : le focus va au champ de recherche
    this.champRecherche?.nativeElement.focus();
  }
}

