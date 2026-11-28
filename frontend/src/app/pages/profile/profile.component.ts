import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile, Experience } from '../../core/models/portfolio.models';

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  category: 'Business Intelligence' | 'Data Engineering' | 'Data Science & IA' | 'Full Stack & Dev' | 'Bases de Données';
  credentialUrl?: string;
  credentialId?: string;
  skills: string[];
  icon: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProfileComponent implements OnInit {
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Développeur Full Stack & Data Specialist (Data Engineer / Scientist / Analyst & BI)',
    bio: 'Data Analyst & Développeur Full Stack avec une solide expertise en Business Intelligence (Power BI, DAX, SQL, Python), ingénierie de données (ETL/ELT), Machine Learning et développement logiciel moderne (Angular, Node.js, PostgreSQL). Capacité démontrée à transformer des flux de données complexes en indicateurs de pilotage stratégiques pour CODIR et à construire des applications web scalables.',
    email: 'gningkhalilo49@gmail.com',
    phone: '+221 78 518 75 05',
    location: 'Dakar, Sénégal',
    githubUrl: 'https://github.com/IbrahimaGN',
    linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue',
    status: 'Disponible pour opportunités Full Stack, Data & BI'
  };

  workExperiences: Experience[] = [];
  educations: Experience[] = [];
  loading = true;

  selectedCertCategory = 'Tous';
  certCategories = ['Tous', 'Business Intelligence', 'Data Engineering', 'Data Science & IA', 'Bases de Données', 'Full Stack & Dev'];

  // TOUTES LES 18 CERTIFICATIONS REELLES LINKEDIN D'IBRAHIMA GNINGUE
  certifications: CertificationItem[] = [
    {
      name: 'Certificat Design in Power BI',
      issuer: 'DataCamp',
      date: 'Janv. 2025',
      category: 'Business Intelligence',
      credentialUrl: 'https://www.datacamp.com/completed/statement-of-accomplishment/track/d0863ce2870fbf8ccb3b33a345aa1012cdfaef56',
      skills: ['Design Power BI', 'Microsoft Power BI', 'Data Visualisation'],
      icon: 'fa-solid fa-chart-column'
    },
    {
      name: 'Certificat User-Oriented Design in Power BI',
      issuer: 'DataCamp',
      date: 'Janv. 2025',
      category: 'Business Intelligence',
      credentialUrl: 'https://www.datacamp.com/completed/statement-of-accomplishment/course/80c821b6fd137dc100508a450d60197620419478',
      skills: ['Microsoft Power BI', 'UI/UX Dashboard'],
      icon: 'fa-solid fa-chart-pie'
    },
    {
      name: 'Data Engineering Essentials',
      issuer: 'Coursera / Credly',
      date: 'Oct. 2024',
      category: 'Data Engineering',
      credentialUrl: 'https://www.credly.com/badges/1c399360-f739-4922-b02e-1e9066aad38b',
      skills: ['Data Pipelines', 'ETL', 'Big Data'],
      icon: 'fa-solid fa-network-wired'
    },
    {
      name: 'Build a Machine Learning Web App with Streamlit and Python',
      issuer: 'Coursera',
      date: 'Oct. 2024',
      category: 'Data Science & IA',
      credentialId: 'KLY2D269TEZ8',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/KLY2D269TEZ8',
      skills: ['Python', 'Pandas', 'Streamlit', 'Machine Learning'],
      icon: 'fa-brands fa-python'
    },
    {
      name: 'Exploratory Data Analysis With Python and Pandas (EDA)',
      issuer: 'Coursera',
      date: 'Oct. 2024',
      category: 'Data Science & IA',
      credentialId: 'SPHUA9KNUXIW',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/SPHUA9KNUXIW',
      skills: ['Seaborn', 'Data Visualisation', 'EDA', 'Pandas'],
      icon: 'fa-solid fa-magnifying-glass-chart'
    },
    {
      name: 'Introduction to Big Data',
      issuer: 'Coursera',
      date: 'Oct. 2024',
      category: 'Data Engineering',
      credentialId: 'B6ROWLQ2O8K9',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/B6ROWLQ2O8K9',
      skills: ['Introduction to Big Data', 'Hadoop', 'Distributed Systems'],
      icon: 'fa-solid fa-server'
    },
    {
      name: 'Introduction to NoSQL Databases',
      issuer: 'Coursera',
      date: 'Sept. 2024',
      category: 'Bases de Données',
      credentialId: 'AWJVS8P2TR02',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/AWJVS8P2TR02',
      skills: ['Cassandra', 'MongoDB', 'NoSQL Databases'],
      icon: 'fa-solid fa-database'
    },
    {
      name: 'Certificat en Traitement de Données Avancées',
      issuer: 'FORCE-N Sénégal',
      date: 'Août 2024',
      category: 'Data Engineering',
      skills: ['Microsoft Excel Avancé', 'Tableaux de bord Excel', 'Power Query'],
      icon: 'fa-solid fa-file-excel'
    },
    {
      name: 'The Structured Query Language (SQL)',
      issuer: 'Coursera',
      date: 'Août 2024',
      category: 'Bases de Données',
      credentialId: 'KW0MI8HRKW1L',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/KW0MI8HRKW1L',
      skills: ['MySQL', 'PostgreSQL', 'SQL Avancé', 'Jointures complexes'],
      icon: 'fa-solid fa-table'
    },
    {
      name: 'Python Project for Data Engineering',
      issuer: 'Coursera',
      date: 'Août 2024',
      category: 'Data Engineering',
      credentialId: 'P9QS8GOFCU2H',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/P9QS8GOFCU2H',
      skills: ['Python', 'Pandas', 'Pipelines ETL', 'Ingestion'],
      icon: 'fa-solid fa-gears'
    },
    {
      name: 'Data Visualization with Python',
      issuer: 'Coursera',
      date: 'Août 2024',
      category: 'Data Science & IA',
      credentialId: 'PZWX7JJAYMQ7',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/PZWX7JJAYMQ7',
      skills: ['Seaborn', 'Matplotlib', 'Plotly', 'Python'],
      icon: 'fa-solid fa-chart-line'
    },
    {
      name: 'Python for Data Science, AI & Development',
      issuer: 'Coursera (IBM)',
      date: 'Juil. 2024',
      category: 'Data Science & IA',
      credentialId: 'EXY5KJH962TD',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/EXY5KJH962TD',
      skills: ['Python', 'Web Scraping', 'Data Science', 'AI'],
      icon: 'fa-brands fa-python'
    },
    {
      name: 'Introduction to Data Engineering',
      issuer: 'Coursera',
      date: 'Juil. 2024',
      category: 'Data Engineering',
      credentialId: 'GXMSURPGH5MC',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/GXMSURPGH5MC',
      skills: ['Big Data', 'Pipelines de données', 'Data Ingestion'],
      icon: 'fa-solid fa-diagram-project'
    },
    {
      name: 'Certificat en Développement Front-End',
      issuer: 'FORCE-N Sénégal',
      date: 'Mars 2024',
      category: 'Full Stack & Dev',
      skills: ['HTML5', 'CSS3', 'Introduction Angular', 'JavaScript'],
      icon: 'fa-solid fa-code'
    },
    {
      name: 'SQL Intermediate Certificate',
      issuer: 'Sololearn',
      date: 'Mai 2024',
      category: 'Bases de Données',
      credentialId: 'CC-JMBBCM50',
      credentialUrl: 'https://www.sololearn.com/certificates/CC-JMBBCM50',
      skills: ['Administration BDD', 'MySQL', 'SQL Optimization'],
      icon: 'fa-solid fa-cubes'
    },
    {
      name: 'Certificat en Data Analysis',
      issuer: 'FORCE-N Sénégal',
      date: 'Mars 2024',
      category: 'Data Science & IA',
      skills: ['Python', 'Statistiques', 'Data Analytics'],
      icon: 'fa-solid fa-calculator'
    },
    {
      name: 'Certificat en Intelligence Artificielle & Deep Learning',
      issuer: 'FORCE-N Sénégal',
      date: 'Mars 2024',
      category: 'Data Science & IA',
      skills: ['Python', 'Deep Learning', 'Machine Learning'],
      icon: 'fa-solid fa-brain'
    },
    {
      name: 'Getting Started with Power BI Desktop',
      issuer: 'Coursera',
      date: 'Août 2024',
      category: 'Business Intelligence',
      credentialId: '9D4ADP7AFTIT',
      credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/9D4ADP7AFTIT',
      skills: ['Power BI Desktop', 'Dashboard', 'Visualisation de données'],
      icon: 'fa-solid fa-desktop'
    }
  ];

  softSkills = [
    { name: 'Agilité & Adaptabilité', icon: 'fa-solid fa-arrows-split-up-and-left' },
    { name: 'Résolution de problèmes complexes', icon: 'fa-solid fa-puzzle-piece' },
    { name: 'Data Storytelling & Reporting CODIR', icon: 'fa-solid fa-presentation-screen' },
    { name: 'Autonomie & Rigueur analytique', icon: 'fa-solid fa-user-check' },
    { name: 'Travail collaboratif & Écoute', icon: 'fa-solid fa-users' },
    { name: 'Pédagogie & Formation', icon: 'fa-solid fa-chalkboard-user' }
  ];

  languages = [
    { name: 'Français', level: 'Courant' },
    { name: 'Anglais', level: 'Intermédiaire' },
    { name: 'Wolof', level: 'Courant' },
    { name: 'Sérère', level: 'Courant' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProfileData();
  }

  downloadCv(): void {
    this.api.downloadCv(this.profile?.cvUrl, 'CV_Ibrahima_GNINGUE.pdf');
  }

  loadProfileData(): void {
    this.loading = true;
    this.api.getProfile().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.profile = res.data;
        }
      }
    });

    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data && res.data.length > 0) {
          this.workExperiences = res.data.filter(e => e.type !== 'Education');
          this.educations = res.data.filter(e => e.type === 'Education');
        } else {
          this.workExperiences = this.getDefaultWorkExperiences();
          this.educations = this.getDefaultEducations();
        }
        this.loading = false;
      },
      error: () => {
        this.workExperiences = this.getDefaultWorkExperiences();
        this.educations = this.getDefaultEducations();
        this.loading = false;
      }
    });
  }

  get filteredCertifications(): CertificationItem[] {
    if (this.selectedCertCategory === 'Tous') {
      return this.certifications;
    }
    return this.certifications.filter(c => c.category === this.selectedCertCategory);
  }

  getDefaultWorkExperiences(): Experience[] {
    return [
      {
        id: '1',
        role: 'Data Analyst / Décisionnel & BI',
        company: 'SONATEL – DEC',
        location: 'Dakar, Sénégal',
        type: 'Full-time',
        startDate: 'Juillet 2025',
        endDate: '',
        current: true,
        description: '• Superviser la vigie horaire, assurer la facturation et le suivi des KPI des centres de contacts.\n• Concevoir et automatiser des tableaux de bord Power BI pour le pilotage opérationnel.\n• Produire les reportings stratégiques et élaborer les plans de charge.\n• Optimiser les traitements de données pour la prise de décision.',
        skills: ['Power BI', 'DAX', 'SQL', 'Python', 'Excel Avancé', 'KPIs']
      },
      {
        id: '2',
        role: 'Formateur Data Analytics & BI',
        company: 'GOMYCODE',
        location: 'Dakar, Sénégal',
        type: 'Freelance',
        startDate: 'Juillet 2026',
        endDate: '',
        current: true,
        description: '• Animer des formations intensives en Data Analytics, SQL, Python et Power BI.\n• Encadrer les apprenants dans leurs projets de modélisation BI et analyses de données.\n• Concevoir des supports pédagogiques pratiques adaptés aux besoins professionnels.',
        skills: ['Pédagogie', 'Data Analytics', 'SQL', 'Power BI', 'Python', 'Data Storytelling']
      },
      {
        id: '3',
        role: 'Data Analyst (Stage)',
        company: 'SONATEL – DEC',
        location: 'Dakar, Sénégal',
        type: 'Internship',
        startDate: 'Mai 2025',
        endDate: 'Juillet 2025',
        current: false,
        description: '• Développer des tableaux de bord Power BI pour automatiser les reportings opérationnels.\n• Concevoir des flux ETL pour intégrer et fiabiliser les données.\n• Optimiser les traitements afin de réduire de 80% les tâches manuelles.',
        skills: ['Power BI', 'ETL', 'SQL', 'Python', 'Automatisation']
      },
      {
        id: '4',
        role: 'Data Analyst Financier (Stage)',
        company: 'SONATEL – DST',
        location: 'Dakar, Sénégal',
        type: 'Internship',
        startDate: 'Novembre 2024',
        endDate: 'Mai 2025',
        current: false,
        description: '• Concevoir des tableaux de bord Power BI financier pour le CODIR.\n• Automatiser les reportings et optimiser les processus décisionnels.\n• Modéliser les données et développer des KPI financiers.\n• Analyser les écarts entre les réalisations et les budgets.',
        skills: ['Power BI', 'DAX', 'Power Query', 'Modélisation Financière', 'Excel']
      },
      {
        id: '5',
        role: 'Data Analyst / CC (Stage)',
        company: 'SONATEL – DV',
        location: 'Dakar, Sénégal',
        type: 'Internship',
        startDate: 'Août 2022',
        endDate: 'Octobre 2022',
        current: false,
        description: '• Analyser les besoins clients et proposer des solutions adaptées.\n• Suivre les indicateurs clés de qualité : C-SAT, D-SAT, DMT et DMA.\n• Produire des rapports d’aide à la décision.',
        skills: ['Excel', 'SQL', 'KPIs', 'Reporting']
      },
      {
        id: '6',
        role: 'Agent Recenseur',
        company: 'ANSD (Agence Nationale de la Statistique et de la Démographie)',
        location: 'Sénégal',
        type: 'Freelance',
        startDate: 'Mai 2023',
        endDate: 'Juin 2023',
        current: false,
        description: '• Confirmer la cartographie du terrain et collecte rigoureuse de données démographiques.',
        skills: ['Collecte de données', 'Cartographie', 'Enquête']
      }
    ];
  }

  getDefaultEducations(): Experience[] {
    return [
      {
        id: 'e1',
        role: 'Licence Développement Web & Mobile',
        company: 'ESP 221 (École Supérieure Polytechnique)',
        location: 'Dakar, Sénégal',
        type: 'Education',
        startDate: '2025',
        endDate: '2026',
        current: true,
        description: 'Conception et ingénierie logicielle avancée : Angular, React, TypeScript, Node.js, Express, PostgreSQL, architectures web distribuées, Docker et technologies mobiles.',
        skills: ['Angular', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Mobile']
      },
      {
        id: 'e2',
        role: 'Certification (CPS) Développement Data',
        company: 'ORANGE DIGITAL CENTER',
        location: 'Dakar, Sénégal',
        type: 'Education',
        startDate: '2024',
        endDate: '2024',
        current: false,
        description: 'Formation d’excellence en ingénierie des données : pipelines ETL/ELT avec Talend OS, Big Data, modélisation de bases de données relationnelles et non relationnelles, Machine Learning appliqué.',
        skills: ['Data Engineering', 'Talend OS', 'Python', 'ETL/ELT', 'Big Data', 'Machine Learning']
      },
      {
        id: 'e3',
        role: 'Licence 3 Statistiques et Informatique Décisionnelle',
        company: 'Université Alioune Diop de Bambey (UADB)',
        location: 'Bambey, Sénégal',
        type: 'Education',
        startDate: '2020',
        endDate: '2023',
        current: false,
        description: 'Formation universitaire approfondie en modélisation statistique, probabilités, économétrie, Data Mining, entrepôts de données (Data Warehouse) et requêtage SQL décisionnel.',
        skills: ['Statistiques', 'Data Mining', 'SQL', 'R', 'Data Warehouse', 'Python']
      }
    ];
  }
}
