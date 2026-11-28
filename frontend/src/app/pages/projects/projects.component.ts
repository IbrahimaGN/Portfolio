import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Project } from '../../core/models/portfolio.models';
import { CATEGORIES_PROJETS } from '../../core/constants/categories';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  visibleProjects: Project[] = [];

  readonly PAGE_SIZE = 3;
  displayCount = this.PAGE_SIZE;

  categories: string[] = ['Tous', ...CATEGORIES_PROJETS];
  selectedCategory = 'Tous';
  searchQuery = '';
  loading = true;
  // API injoignable : on affiche les projets de repli, signalés comme contenu hors ligne
  horsLigne = false;

  selectedProject: Project | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  // Fermeture de la modale de détail avec la touche Échap
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedProject) {
      this.closeProjectModal();
    }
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
    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.projects = res.data;
        } else {
          this.projects = this.getDefaultProjects();
          this.horsLigne = !res.success;
        }
        this.majCategories();
        this.filterProjects();
        this.loading = false;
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

  getDefaultProjects(): Project[] {
    return [
      {
        id: '1',
        title: 'Système Décisionnel & Dashboards CODIR Sonatel',
        slug: 'systeme-decisionnel-sonatel-codir',
        summary: 'Tableaux de bord financiers et opérationnels automatisés Power BI avec modélisation DAX et intégration multi-sources.',
        description: 'Mise en place d’une architecture décisionnelle complète pour le pilotage d’activité : modélisation de données complexes (étoile/flocon), développement d’indicateurs financiers de pointe en DAX, connexion aux bases SQL et réduction de 80% des tâches manuelles de reporting.',
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Power BI', 'DAX', 'SQL', 'Python', 'Data Modeling', 'Reporting CODIR'],
        demoUrl: 'https://github.com/IbrahimaGN',
        githubUrl: 'https://github.com/IbrahimaGN'
      },
      {
        id: '2',
        title: 'Analyse de Satisfaction Clients (CSAT / NPS)',
        slug: 'analyse-de-satisfaction-clients',
        summary: 'Analyse exploratoire de données (EDA), calcul et modélisation des scores de satisfaction client et prédiction du churn.',
        description: 'Projet d’analyse data approfondi évaluant les retours clients : segmentation de clientèle, identification des facteurs d’insatisfaction, indicateurs CSAT, NPS et visualisations prédictives avec Python et Pandas.',
        coverImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Science & IA',
        featured: true,
        tags: ['Python', 'Data Analytics', 'EDA', 'Satisfaction Client', 'Pandas'],
        demoUrl: 'https://github.com/IbrahimaGN/Analyse-de-satisfaction-clients',
        githubUrl: 'https://github.com/IbrahimaGN/Analyse-de-satisfaction-clients'
      },
      {
        id: '3',
        title: 'Zento Wallet App (Mobile)',
        slug: 'zento-wallet-app',
        summary: 'Application mobile moderne de portefeuille électronique et gestion de transactions financières développée avec Flutter & Dart.',
        description: 'Application mobile intuitive permettant la gestion de solde en temps réel, transferts d’argent sécurisés, historique de transactions détaillées et statistiques de dépenses interactives.',
        coverImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
        category: 'Mobile',
        featured: true,
        tags: ['Flutter', 'Dart', 'Mobile', 'FinTech', 'API REST'],
        demoUrl: 'https://github.com/IbrahimaGN/zento_wallet_app',
        githubUrl: 'https://github.com/IbrahimaGN/zento_wallet_app'
      },
      {
        id: '4',
        title: 'Pipeline ETL & Traitement Statistique avec le Langage R',
        slug: 'projet-r-etl',
        summary: 'Pipeline d’extraction, transformation et chargement (ETL) de données volumineuses avec R et ggplot2.',
        description: 'Conception d’un flux complet de traitement de données : ingestion automatisée, nettoyage statistique avec dplyr/tidyr, modélisation et restitution visuelle par graphiques statistiques avancés.',
        coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Engineering',
        featured: true,
        tags: ['R', 'ETL', 'Data Processing', 'Statistiques', 'ggplot2'],
        demoUrl: 'https://github.com/IbrahimaGN/Projet_R',
        githubUrl: 'https://github.com/IbrahimaGN/Projet_R'
      },
      {
        id: '5',
        title: 'Structuration & Conversion de Données Multi-Formats',
        slug: 'structuration-de-donnees',
        summary: 'Programme Python de conversion et standardisation de données (CSV, JSON, YAML, XML) pour pipelines data.',
        description: 'Outil d’ingénierie logicielle permettant l’interopérabilité des flux de données : parsing, validation de schéma et conversion automatique entre formats hétérogènes.',
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Engineering',
        featured: true,
        tags: ['Python', 'Data Engineering', 'ETL', 'JSON', 'YAML', 'XML'],
        demoUrl: 'https://github.com/IbrahimaGN/Structuration_de_donnees',
        githubUrl: 'https://github.com/IbrahimaGN/Structuration_de_donnees'
      },
      {
        id: '6',
        title: 'Automatisation Business Intelligence & KPI',
        slug: 'business-intelligence-python',
        summary: 'Scripts d’extraction de données et calcul automatisé d’indicateurs de performance clés (KPI).',
        description: 'Mise en place de scripts analytiques pour consolider les données multi-sources et générer des indicateurs d’aide à la décision pour le pilotage d’entreprise.',
        coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Python', 'Business Intelligence', 'Data Modeling', 'KPIs'],
        demoUrl: 'https://github.com/IbrahimaGN/Business-intelligence',
        githubUrl: 'https://github.com/IbrahimaGN/Business-intelligence'
      },
      {
        id: '7',
        title: 'Dashboards & Modélisation Avancée Power BI',
        slug: 'power-bi-certification-projects',
        summary: 'Collection de tableaux de bord décisionnels, modélisation en étoile et mesures DAX complexes.',
        description: 'Projets d’application pratique en Business Intelligence : élaboration de modèles de données robustes, intégration Power Query et conception de dashboards interactifs.',
        coverImage: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Power BI', 'DAX', 'Data Visualisation', 'Reporting'],
        demoUrl: 'https://github.com/IbrahimaGN/power_bi_certification',
        githubUrl: 'https://github.com/IbrahimaGN/power_bi_certification'
      },
      {
        id: '8',
        title: 'Tableaux de Bord Financiers & Macros Excel / VBA',
        slug: 'excel-vba-certifications',
        summary: 'Modèles financiers Excel automatisés, requêtes Power Query et automatisation VBA.',
        description: 'Création d’outils d’analyse financière sous Excel : traitement de données complexes, formules matricielles, graphiques dynamiques et automatisation de tâches répétitives.',
        coverImage: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Microsoft Excel', 'VBA', 'Power Query', 'Tableaux de bord'],
        demoUrl: 'https://github.com/IbrahimaGN/Excel_certifications',
        githubUrl: 'https://github.com/IbrahimaGN/Excel_certifications'
      },
      {
        id: '9',
        title: 'Visualisation de Données Interactive avec D3.js',
        slug: 'd3js-dataviz',
        summary: 'Graphiques vectoriels interactifs et visualisations de données dynamiques sur mesure avec D3.js.',
        description: 'Exploration et rendu de graphiques sur mesure dans le navigateur : diagrammes animés, cartographies et représentations de flux complexes.',
        coverImage: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=1200&auto=format&fit=crop&q=80',
        category: 'Web',
        featured: false,
        tags: ['D3.js', 'JavaScript', 'Data Visualisation', 'SVG', 'HTML5'],
        demoUrl: 'https://github.com/IbrahimaGN/D3js_viz',
        githubUrl: 'https://github.com/IbrahimaGN/D3js_viz'
      },
      {
        id: '10',
        title: 'Hotel221 - Plateforme & API FastAPI',
        slug: 'hotel221-fastapi',
        summary: 'API RESTful haute performance pour système de réservation et gestion hôtelière complète.',
        description: 'Conception d’un backend performant avec FastAPI (Python), documentation Swagger OpenAPI interactive, gestion des chambres, réservations, authentification et intégration de base de données relationnelle.',
        coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: true,
        tags: ['FastAPI', 'Python', 'Swagger', 'PostgreSQL', 'REST API'],
        demoUrl: 'https://github.com/IbrahimaGN/hotel221-fastapi',
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-fastapi'
      },
      {
        id: '11',
        title: 'Hotel221 - Frontend Angular',
        slug: 'hotel221-angular',
        summary: 'Application cliente Angular réactive pour la réservation et le suivi des séjours hôteliers.',
        description: 'Interface web moderne construite avec Angular et TypeScript, intégrant la sélection de chambres, panier dynamique, filtrage par dates et connexion fluide avec l’API FastAPI.',
        coverImage: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&auto=format&fit=crop&q=80',
        category: 'Frontend',
        featured: true,
        tags: ['Angular', 'TypeScript', 'SCSS', 'SPA', 'RxJS'],
        demoUrl: 'https://github.com/IbrahimaGN/hotel221-tp',
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-tp'
      },
      {
        id: '12',
        title: 'Infrastructure Cloud & DevOps AWS (Terraform / IaC)',
        slug: 'to-devops-aws',
        summary: 'Provisioning automatisé d’infrastructures cloud sur AWS avec Terraform (HCL) et CI/CD.',
        description: 'Déploiement d’architectures modulaires sécurisées : VPC, sous-réseaux, passerelles Internet, instances EC2, groupes de sécurité et pipelines d’intégration continue.',
        coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
        category: 'DevOps',
        featured: true,
        tags: ['Terraform', 'HCL', 'AWS', 'DevOps', 'CI/CD', 'Cloud'],
        demoUrl: 'https://github.com/IbrahimaGN/to-devops-aws',
        githubUrl: 'https://github.com/IbrahimaGN/to-devops-aws'
      },
      {
        id: '13',
        title: 'Projet Wallet Angular (Finances Personnelles)',
        slug: 'projet-wallet-angular',
        summary: 'Dashboard frontend Angular de suivi budgétaire, gestion de soldes et visualisation des flux financiers.',
        description: 'Application Angular avec graphiques dynamiques, catégorisation des dépenses et revenus, alertes de budget et responsive design.',
        coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80',
        category: 'Frontend',
        featured: false,
        tags: ['Angular', 'TypeScript', 'FinTech', 'Dashboard'],
        demoUrl: 'https://github.com/IbrahimaGN/Projet_Wallet_angular',
        githubUrl: 'https://github.com/IbrahimaGN/Projet_Wallet_angular'
      },
      {
        id: '14',
        title: 'Gestion de Banque - API FastAPI',
        slug: 'gestion-banque-fastapi',
        summary: 'API bancaire pour gestion des comptes, dépôts, retraits et historiques de transactions.',
        description: 'Backend sécurisé assurant la cohérence transactionnelle, la validation des opérations de débit/crédit et la gestion des utilisateurs avec FastAPI.',
        coverImage: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: false,
        tags: ['FastAPI', 'Python', 'Banque', 'SQLAlchemy'],
        demoUrl: 'https://github.com/IbrahimaGN/GestionBanqueFastAPI',
        githubUrl: 'https://github.com/IbrahimaGN/GestionBanqueFastAPI'
      },
      {
        id: '15',
        title: 'Gestion de Stock & Inventaire (FastAPI & Node Express)',
        slug: 'stock-produit-fastapi-node',
        summary: 'Système complet de gestion de stocks, catalogue produits et suivi des commandes.',
        description: 'Implémentation comparative et modulaire en Python FastAPI et Node.js Express pour la gestion de catalogue, approvisionnements et alertes de rupture de stock.',
        coverImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&auto=format&fit=crop&q=80',
        category: 'Fullstack',
        featured: false,
        tags: ['FastAPI', 'Node.js', 'Express', 'Inventaire', 'CRUD'],
        demoUrl: 'https://github.com/IbrahimaGN/StockProduit-FastApi',
        githubUrl: 'https://github.com/IbrahimaGN/StockProduit-FastApi'
      },
      {
        id: '16',
        title: 'Gestion d’Agence Immobilière',
        slug: 'gestion-agence-immobiliere',
        summary: 'Plateforme de gestion de biens immobiliers, annonces de vente/location et fiches clients.',
        description: 'Application Node.js / Express avec gestion multi-critères des logements, filtrage géographique et base de données relationnelle.',
        coverImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&auto=format&fit=crop&q=80',
        category: 'Fullstack',
        featured: false,
        tags: ['Node.js', 'Express', 'JavaScript', 'Immobilier'],
        demoUrl: 'https://github.com/IbrahimaGN/Gestion-agence-immobiliere',
        githubUrl: 'https://github.com/IbrahimaGN/Gestion-agence-immobiliere'
      },
      {
        id: '17',
        title: 'FitTrackPro - Suivi Santé & Fitness',
        slug: 'fittrackpro',
        summary: 'Application web interactive pour le suivi des séances d’entraînement, calories et objectifs sportifs.',
        description: 'Interface ergonomique pour planifier des programmes sportifs et suivre la progression des performances physiques au fil du temps.',
        coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&auto=format&fit=crop&q=80',
        category: 'Web',
        featured: false,
        tags: ['HTML5', 'CSS3', 'JavaScript', 'Fitness'],
        demoUrl: 'https://github.com/IbrahimaGN/FitTrackPro',
        githubUrl: 'https://github.com/IbrahimaGN/FitTrackPro'
      },
      {
        id: '18',
        title: 'Gestion de Bibliothèque & Emprunts (Python / API)',
        slug: 'gestion-bibliotheque-api',
        summary: 'Système d’automatisation des emprunts, gestion du fonds documentaire et alertes retards.',
        description: 'Solutions développées en Python (Desktop & API REST) pour gérer le catalogue de livres, adhérents et statistiques d’emprunts.',
        coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: false,
        tags: ['Python', 'FastAPI', 'Bibliothèque', 'SQL'],
        demoUrl: 'https://github.com/IbrahimaGN/Gestion_BiblioAPI',
        githubUrl: 'https://github.com/IbrahimaGN/Gestion_BiblioAPI'
      },
      {
        id: '19',
        title: 'VIGIE - Outil Opérationnel & Suivi Télécoms (Sonatel)',
        slug: 'vigie-sonatel',
        summary: 'Interface de vigie horaire et supervision des KPI pour les centres de contacts.',
        description: 'Outil de suivi en temps réel des flux d’appels, indicateurs de qualité de service et dimensionnement des équipes télécoms.',
        coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['HTML', 'JavaScript', 'KPIs', 'Télécoms', 'Vigie'],
        demoUrl: 'https://github.com/IbrahimaGN/VIGIE',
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
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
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

  openProjectModal(project: Project): void {
    this.selectedProject = project;
  }

  closeProjectModal(): void {
    this.selectedProject = null;
  }
}

