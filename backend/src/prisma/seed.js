import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const COUT_BCRYPT = 12;
const LONGUEUR_MIN_MOT_DE_PASSE = 12;

async function main() {
  // Garde-fou : le seed EFFACE les données, il ne s'exécute pas en production sans --force explicite
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    throw new Error(
      'Seed refusé : NODE_ENV=production. Ce script EFFACE puis recrée le profil, les expériences, les compétences et les projets. ' +
        'Si vous voulez vraiment l’exécuter sur la base de production, relancez-le avec l’argument --force (node src/prisma/seed.js --force).'
    );
  }

  console.log('🌱 Synchronisation complète des projets GitHub & CV pour Ibrahima GNINGUE...');

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME;

  if (!adminEmail || !adminPassword || !adminName) {
    throw new Error('ADMIN_EMAIL, ADMIN_PASSWORD et ADMIN_NAME doivent être définis dans l’environnement pour exécuter le seed.');
  }

  if (adminPassword.startsWith('a_remplacer') || adminPassword.length < LONGUEUR_MIN_MOT_DE_PASSE) {
    throw new Error(
      `ADMIN_PASSWORD refusé : valeur d’exemple ou moins de ${LONGUEUR_MIN_MOT_DE_PASSE} caractères. Choisissez un mot de passe robuste.`
    );
  }

  // 1. Compte Administrateur (le mot de passe n'est défini qu'à la création, jamais réécrit)
  const hashedPassword = await bcrypt.hash(adminPassword, COUT_BCRYPT);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: 'ADMIN',
    },
    create: {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  // 2. Profil
  await prisma.profile.deleteMany();
  await prisma.profile.create({
    data: {
      fullName: 'Ibrahima GNINGUE',
      title: 'Développeur Full Stack & Data Specialist (Data Engineer / Scientist / Analyst & BI)',
      bio: 'Data Analyst & Développeur Full Stack avec une solide expertise en Business Intelligence (Power BI, DAX, SQL, Python), ingénierie de données (ETL/ELT), Machine Learning et développement logiciel moderne (Angular, Node.js, FastAPI, PostgreSQL). Expérimenté dans la conception de dashboards décisionnels pour CODIR, l’automatisation de flux analytiques et le déploiement d’architectures cloud et conteneurisées.',
      email: 'gningkhalilo49@gmail.com',
      phone: '+221 78 518 75 05',
      location: 'Dakar, Sénégal',
      githubUrl: 'https://github.com/IbrahimaGN',
      linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue',
      status: 'Disponible pour opportunités Full Stack, Data & BI',
    },
  });

  // 3. Expériences Professionnelles & Formations
  await prisma.experience.deleteMany();
  await prisma.experience.createMany({
    data: [
      {
        role: 'Data Analyst / Décisionnel & BI',
        company: 'SONATEL – DEC',
        location: 'Dakar, Sénégal',
        type: 'Full-time',
        startDate: 'Juillet 2025',
        endDate: null,
        current: true,
        description: '• Superviser la vigie horaire, assurer la facturation et le suivi des KPI des centres de contacts.\n• Concevoir et automatiser des tableaux de bord Power BI pour le pilotage opérationnel.\n• Produire les reportings stratégiques et élaborer les plans de charge.\n• Optimiser les traitements de données pour la prise de décision métier.',
        skills: ['Power BI', 'DAX', 'SQL', 'Python', 'Excel Avancé', 'KPIs'],
        order: 1,
      },
      {
        role: 'Formateur Data Analytics & BI',
        company: 'GOMYCODE',
        location: 'Dakar, Sénégal',
        type: 'Freelance',
        startDate: 'Juillet 2026',
        endDate: null,
        current: true,
        description: '• Animer des formations en Data Analytics, SQL, Python et Power BI.\n• Encadrer les apprenants dans leurs projets de modélisation BI et analyses de données.\n• Concevoir des supports pédagogiques pratiques adaptés aux besoins professionnels.',
        skills: ['Pédagogie', 'Data Analytics', 'SQL', 'Power BI', 'Python'],
        order: 2,
      },
      {
        role: 'Data Analyst (Stage)',
        company: 'SONATEL – DEC',
        location: 'Dakar, Sénégal',
        type: 'Internship',
        startDate: 'Mai 2025',
        endDate: 'Juillet 2025',
        current: false,
        description: '• Développer des tableaux de bord Power BI pour automatiser les reportings opérationnels.\n• Concevoir des flux ETL pour intégrer et fiabiliser les données.\n• Optimiser les traitements afin de réduire de 80% les tâches manuelles.',
        skills: ['Power BI', 'ETL', 'SQL', 'Python', 'Automatisation'],
        order: 3,
      },
      {
        role: 'Data Analyst Financier (Stage)',
        company: 'SONATEL – DST',
        location: 'Dakar, Sénégal',
        type: 'Internship',
        startDate: 'Novembre 2024',
        endDate: 'Mai 2025',
        current: false,
        description: '• Concevoir des tableaux de bord Power BI financier pour le CODIR.\n• Automatiser les reportings et optimiser les processus décisionnels.\n• Modéliser les données et développer des KPI financiers.\n• Analyser les écarts entre les réalisations et les budgets.',
        skills: ['Power BI', 'DAX', 'Power Query', 'Modélisation Financière'],
        order: 4,
      },
      {
        role: 'Licence Développement Web & Mobile',
        company: 'ESP 221 (École Supérieure Polytechnique)',
        location: 'Dakar, Sénégal',
        type: 'Education',
        startDate: '2025',
        endDate: '2026',
        current: true,
        description: 'Conception et développement logiciel avancé : Angular, React, Node.js, Express, PostgreSQL, architectures web réactives, Docker et technologies mobiles.',
        skills: ['Angular', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Mobile'],
        order: 5,
      },
      {
        role: 'Certification (CPS) Développement Data',
        company: 'ORANGE DIGITAL CENTER',
        location: 'Dakar, Sénégal',
        type: 'Education',
        startDate: '2024',
        endDate: '2024',
        current: false,
        description: 'Ingénierie des données, flux ETL, Big Data, modélisation relationnelle et analytique.',
        skills: ['Data Engineering', 'Talend', 'Python', 'ETL', 'Machine Learning'],
        order: 6,
      },
      {
        role: 'Licence 3 Statistiques et Informatique Décisionnelle',
        company: 'Université Alioune Diop de Bambey (UADB)',
        location: 'Bambey, Sénégal',
        type: 'Education',
        startDate: '2020',
        endDate: '2023',
        current: false,
        description: 'Modélisation statistique, probabilités, Data Mining, entrepôts de données (Data Warehouse) et requêtage SQL décisionnel.',
        skills: ['Statistiques', 'Data Mining', 'SQL', 'R', 'Data Warehouse'],
        order: 7,
      },
    ],
  });

  // 4. Compétences
  await prisma.skill.deleteMany();
  await prisma.skill.createMany({
    data: [
      { name: 'Power BI (DAX, Power Query)', category: 'Business Intelligence', level: 98, featured: true, order: 1 },
      { name: 'Tableau & Looker Studio', category: 'Business Intelligence', level: 88, featured: true, order: 2 },
      { name: 'Python (Pandas, NumPy, Scikit-learn)', category: 'Data Science & IA', level: 95, featured: true, order: 3 },
      { name: 'Machine Learning & Deep Learning (TF/Keras)', category: 'Data Science & IA', level: 82, featured: true, order: 4 },
      { name: 'Pipelines ETL / ELT (Talend OS)', category: 'Data Engineering', level: 88, featured: true, order: 5 },
      { name: 'PostgreSQL & MySQL', category: 'Database', level: 92, featured: true, order: 6 },
      { name: 'Angular / TypeScript', category: 'Frontend', level: 90, featured: true, order: 7 },
      { name: 'Node.js / Express.js', category: 'Backend', level: 90, featured: true, order: 8 },
      { name: 'FastAPI & Python Backend', category: 'Backend', level: 92, featured: true, order: 9 },
      { name: 'Flutter / Dart', category: 'Mobile', level: 80, featured: false, order: 10 },
      { name: 'Docker & Conteneurisation', category: 'DevOps', level: 85, featured: true, order: 11 },
      { name: 'Terraform & AWS (IaC)', category: 'DevOps', level: 78, featured: false, order: 12 },
      { name: 'Git, GitHub & CI/CD Actions', category: 'DevOps', level: 90, featured: false, order: 13 },
      { name: 'Microsoft Excel (VBA, Power Pivot)', category: 'Data Analysis', level: 95, featured: false, order: 14 },
    ],
  });

  // 5. TOUS LES PROJETS REELS GITHUB (AVEC CEUX DE 2024)
  await prisma.project.deleteMany();
  await prisma.project.createMany({
    data: [
      {
        title: 'Système Décisionnel & Dashboards CODIR Sonatel',
        slug: 'systeme-decisionnel-sonatel-codir',
        summary: 'Tableaux de bord financiers et opérationnels automatisés Power BI avec modélisation DAX et intégration multi-sources.',
        description: 'Mise en place d’une architecture décisionnelle complète pour le pilotage d’activité : modélisation de données complexes (étoile/flocon), développement d’indicateurs financiers de pointe en DAX, connexion aux bases SQL et réduction de 80% des tâches manuelles de reporting.',
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Power BI', 'DAX', 'SQL', 'Python', 'Data Modeling', 'Reporting CODIR'],
        demoUrl: 'https://github.com/IbrahimaGN',
        githubUrl: 'https://github.com/IbrahimaGN',
        order: 1,
      },
      {
        title: 'Analyse de Satisfaction Clients (CSAT / NPS)',
        slug: 'analyse-de-satisfaction-clients',
        summary: 'Analyse exploratoire de données (EDA), calcul et modélisation des scores de satisfaction client et prédiction du churn.',
        description: 'Projet d’analyse data approfondi évaluant les retours clients : segmentation de clientèle, identification des facteurs d’insatisfaction, indicateurs CSAT, NPS et visualisations prédictives avec Python et Pandas.',
        coverImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Science & IA',
        featured: true,
        tags: ['Python', 'Data Analytics', 'EDA', 'Satisfaction Client', 'Pandas'],
        demoUrl: 'https://github.com/IbrahimaGN/Analyse-de-satisfaction-clients',
        githubUrl: 'https://github.com/IbrahimaGN/Analyse-de-satisfaction-clients',
        order: 2,
      },
      {
        title: 'Zento Wallet App (Mobile)',
        slug: 'zento-wallet-app',
        summary: 'Application mobile moderne de portefeuille électronique et gestion de transactions financières développée avec Flutter & Dart.',
        description: 'Application mobile intuitive permettant la gestion de solde en temps réel, transferts d’argent sécurisés, historique de transactions détaillées et statistiques de dépenses interactives.',
        coverImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
        category: 'Mobile',
        featured: true,
        tags: ['Flutter', 'Dart', 'Mobile', 'FinTech', 'API REST'],
        demoUrl: 'https://github.com/IbrahimaGN/zento_wallet_app',
        githubUrl: 'https://github.com/IbrahimaGN/zento_wallet_app',
        order: 3,
      },
      {
        title: 'Pipeline ETL & Traitement Statistique avec le Langage R',
        slug: 'projet-r-etl',
        summary: 'Pipeline d’extraction, transformation et chargement (ETL) de données volumineuses avec R et ggplot2.',
        description: 'Conception d’un flux complet de traitement de données : ingestion automatisée, nettoyage statistique avec dplyr/tidyr, modélisation et restitution visuelle par graphiques statistiques avancés.',
        coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Engineering',
        featured: true,
        tags: ['R', 'ETL', 'Data Processing', 'Statistiques', 'ggplot2'],
        demoUrl: 'https://github.com/IbrahimaGN/Projet_R',
        githubUrl: 'https://github.com/IbrahimaGN/Projet_R',
        order: 4,
      },
      {
        title: 'Structuration & Conversion de Données Multi-Formats',
        slug: 'structuration-de-donnees',
        summary: 'Programme Python de conversion et standardisation de données (CSV, JSON, YAML, XML) pour pipelines data.',
        description: 'Outil d’ingénierie logicielle permettant l’interopérabilité des flux de données : parsing, validation de schéma et conversion automatique entre formats hétérogènes.',
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
        category: 'Data Engineering',
        featured: true,
        tags: ['Python', 'Data Engineering', 'ETL', 'JSON', 'YAML', 'XML'],
        demoUrl: 'https://github.com/IbrahimaGN/Structuration_de_donnees',
        githubUrl: 'https://github.com/IbrahimaGN/Structuration_de_donnees',
        order: 5,
      },
      {
        title: 'Automatisation Business Intelligence & KPI',
        slug: 'business-intelligence-python',
        summary: 'Scripts d’extraction de données et calcul automatisé d’indicateurs de performance clés (KPI).',
        description: 'Mise en place de scripts analytiques pour consolider les données multi-sources et générer des indicateurs d’aide à la décision pour le pilotage d’entreprise.',
        coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: true,
        tags: ['Python', 'Business Intelligence', 'Data Modeling', 'KPIs'],
        demoUrl: 'https://github.com/IbrahimaGN/Business-intelligence',
        githubUrl: 'https://github.com/IbrahimaGN/Business-intelligence',
        order: 6,
      },
      {
        title: 'Dashboards & Modélisation Avancée Power BI',
        slug: 'power-bi-certification-projects',
        summary: 'Collection de tableaux de bord décisionnels, modélisation en étoile et mesures DAX complexes.',
        description: 'Projets d’application pratique en Business Intelligence : élaboration de modèles de données robustes, intégration Power Query et conception de dashboards interactifs.',
        coverImage: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Power BI', 'DAX', 'Data Visualisation', 'Reporting'],
        demoUrl: 'https://github.com/IbrahimaGN/power_bi_certification',
        githubUrl: 'https://github.com/IbrahimaGN/power_bi_certification',
        order: 7,
      },
      {
        title: 'Tableaux de Bord Financiers & Macros Excel / VBA',
        slug: 'excel-vba-certifications',
        summary: 'Modèles financiers Excel automatisés, requêtes Power Query et automatisation VBA.',
        description: 'Création d’outils d’analyse financière sous Excel : traitement de données complexes, formules matricielles, graphiques dynamiques et automatisation de tâches répétitives.',
        coverImage: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['Microsoft Excel', 'VBA', 'Power Query', 'Tableaux de bord'],
        demoUrl: 'https://github.com/IbrahimaGN/Excel_certifications',
        githubUrl: 'https://github.com/IbrahimaGN/Excel_certifications',
        order: 8,
      },
      {
        title: 'Visualisation de Données Interactive avec D3.js',
        slug: 'd3js-dataviz',
        summary: 'Graphiques vectoriels interactifs et visualisations de données dynamiques sur mesure avec D3.js.',
        description: 'Exploration et rendu de graphiques sur mesure dans le navigateur : diagrammes animés, cartographies et représentations de flux complexes.',
        coverImage: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=1200&auto=format&fit=crop&q=80',
        category: 'Web',
        featured: false,
        tags: ['D3.js', 'JavaScript', 'Data Visualisation', 'SVG', 'HTML5'],
        demoUrl: 'https://github.com/IbrahimaGN/D3js_viz',
        githubUrl: 'https://github.com/IbrahimaGN/D3js_viz',
        order: 9,
      },
      {
        title: 'Hotel221 - Plateforme & API FastAPI',
        slug: 'hotel221-fastapi',
        summary: 'API RESTful haute performance pour système de réservation et gestion hôtelière complète.',
        description: 'Conception d’un backend performant avec FastAPI (Python), documentation Swagger OpenAPI interactive, gestion des chambres, réservations, authentification et intégration de base de données relationnelle.',
        coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: true,
        tags: ['FastAPI', 'Python', 'Swagger', 'PostgreSQL', 'REST API'],
        demoUrl: 'https://github.com/IbrahimaGN/hotel221-fastapi',
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-fastapi',
        order: 10,
      },
      {
        title: 'Hotel221 - Frontend Angular',
        slug: 'hotel221-angular',
        summary: 'Application cliente Angular réactive pour la réservation et le suivi des séjours hôteliers.',
        description: 'Interface web moderne construite avec Angular et TypeScript, intégrant la sélection de chambres, panier dynamique, filtrage par dates et connexion fluide avec l’API FastAPI.',
        coverImage: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&auto=format&fit=crop&q=80',
        category: 'Frontend',
        featured: true,
        tags: ['Angular', 'TypeScript', 'SCSS', 'SPA', 'RxJS'],
        demoUrl: 'https://github.com/IbrahimaGN/hotel221-tp',
        githubUrl: 'https://github.com/IbrahimaGN/hotel221-tp',
        order: 11,
      },
      {
        title: 'Infrastructure Cloud & DevOps AWS (Terraform / IaC)',
        slug: 'to-devops-aws',
        summary: 'Provisioning automatisé d’infrastructures cloud sur AWS avec Terraform (HCL) et CI/CD.',
        description: 'Déploiement d’architectures modulaires sécurisées : VPC, sous-réseaux, passerelles Internet, instances EC2, groupes de sécurité et pipelines d’intégration continue.',
        coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
        category: 'DevOps',
        featured: true,
        tags: ['Terraform', 'HCL', 'AWS', 'DevOps', 'CI/CD', 'Cloud'],
        demoUrl: 'https://github.com/IbrahimaGN/to-devops-aws',
        githubUrl: 'https://github.com/IbrahimaGN/to-devops-aws',
        order: 12,
      },
      {
        title: 'Projet Wallet Angular (Finances Personnelles)',
        slug: 'projet-wallet-angular',
        summary: 'Dashboard frontend Angular de suivi budgétaire, gestion de soldes et visualisation des flux financiers.',
        description: 'Application Angular avec graphiques dynamiques, catégorisation des dépenses et revenus, alertes de budget et responsive design.',
        coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80',
        category: 'Frontend',
        featured: false,
        tags: ['Angular', 'TypeScript', 'FinTech', 'Dashboard'],
        demoUrl: 'https://github.com/IbrahimaGN/Projet_Wallet_angular',
        githubUrl: 'https://github.com/IbrahimaGN/Projet_Wallet_angular',
        order: 13,
      },
      {
        title: 'Gestion de Banque - API FastAPI',
        slug: 'gestion-banque-fastapi',
        summary: 'API bancaire pour gestion des comptes, dépôts, retraits et historiques de transactions.',
        description: 'Backend sécurisé assurant la cohérence transactionnelle, la validation des opérations de débit/crédit et la gestion des utilisateurs avec FastAPI.',
        coverImage: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: false,
        tags: ['FastAPI', 'Python', 'Banque', 'SQLAlchemy'],
        demoUrl: 'https://github.com/IbrahimaGN/GestionBanqueFastAPI',
        githubUrl: 'https://github.com/IbrahimaGN/GestionBanqueFastAPI',
        order: 14,
      },
      {
        title: 'Gestion de Stock & Inventaire (FastAPI & Node Express)',
        slug: 'stock-produit-fastapi-node',
        summary: 'Système complet de gestion de stocks, catalogue produits et suivi des commandes.',
        description: 'Implémentation comparative et modulaire en Python FastAPI et Node.js Express pour la gestion de catalogue, approvisionnements et alertes de rupture de stock.',
        coverImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&auto=format&fit=crop&q=80',
        category: 'Fullstack',
        featured: false,
        tags: ['FastAPI', 'Node.js', 'Express', 'Inventaire', 'CRUD'],
        demoUrl: 'https://github.com/IbrahimaGN/StockProduit-FastApi',
        githubUrl: 'https://github.com/IbrahimaGN/StockProduit-FastApi',
        order: 15,
      },
      {
        title: 'Gestion d’Agence Immobilière',
        slug: 'gestion-agence-immobiliere',
        summary: 'Plateforme de gestion de biens immobiliers, annonces de vente/location et fiches clients.',
        description: 'Application Node.js / Express avec gestion multi-critères des logements, filtrage géographique et base de données relationnelle.',
        coverImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&auto=format&fit=crop&q=80',
        category: 'Fullstack',
        featured: false,
        tags: ['Node.js', 'Express', 'JavaScript', 'Immobilier'],
        demoUrl: 'https://github.com/IbrahimaGN/Gestion-agence-immobiliere',
        githubUrl: 'https://github.com/IbrahimaGN/Gestion-agence-immobiliere',
        order: 16,
      },
      {
        title: 'FitTrackPro - Suivi Santé & Fitness',
        slug: 'fittrackpro',
        summary: 'Application web interactive pour le suivi des séances d’entraînement, calories et objectifs sportifs.',
        description: 'Interface ergonomique pour planifier des programmes sportifs et suivre la progression des performances physiques au fil du temps.',
        coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&auto=format&fit=crop&q=80',
        category: 'Web',
        featured: false,
        tags: ['HTML5', 'CSS3', 'JavaScript', 'Fitness'],
        demoUrl: 'https://github.com/IbrahimaGN/FitTrackPro',
        githubUrl: 'https://github.com/IbrahimaGN/FitTrackPro',
        order: 17,
      },
      {
        title: 'Gestion de Bibliothèque & Emprunts (Python / API)',
        slug: 'gestion-bibliotheque-api',
        summary: 'Système d’automatisation des emprunts, gestion du fonds documentaire et alertes retards.',
        description: 'Solutions développées en Python (Desktop & API REST) pour gérer le catalogue de livres, adhérents et statistiques d’emprunts.',
        coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&auto=format&fit=crop&q=80',
        category: 'Backend',
        featured: false,
        tags: ['Python', 'FastAPI', 'Bibliothèque', 'SQL'],
        demoUrl: 'https://github.com/IbrahimaGN/Gestion_BiblioAPI',
        githubUrl: 'https://github.com/IbrahimaGN/Gestion_BiblioAPI',
        order: 18,
      },
      {
        title: 'VIGIE - Outil Opérationnel & Suivi Télécoms (Sonatel)',
        slug: 'vigie-sonatel',
        summary: 'Interface de vigie horaire et supervision des KPI pour les centres de contacts.',
        description: 'Outil de suivi en temps réel des flux d’appels, indicateurs de qualité de service et dimensionnement des équipes télécoms.',
        coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80',
        category: 'Business Intelligence',
        featured: false,
        tags: ['HTML', 'JavaScript', 'KPIs', 'Télécoms', 'Vigie'],
        demoUrl: 'https://github.com/IbrahimaGN/VIGIE',
        githubUrl: 'https://github.com/IbrahimaGN/VIGIE',
        order: 19,
      },
    ],
  });

  console.log('🎉 Synchronisation terminée : 19 projets réels ajoutés (incluant ceux de 2024) !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
