<div align="center">

# 🚀 Portfolio — Ibrahima GNINGUE

### Data Analyst • Développeur Full Stack • Business Intelligence

[![Angular](https://img.shields.io/badge/Angular-17-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-✓-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)

**Portfolio personnel full stack avec panneau d'administration — 100% open source, déployable gratuitement**

[🌐 Voir le Portfolio en ligne](#) • [📖 API Docs](#) • [📂 Dépôt GitHub](https://github.com/IbrahimaGN/Portfolio)

</div>

---

## 📋 Table des Matières

- [Aperçu du Projet](#-aperçu-du-projet)
- [Stack Technique](#-stack-technique)
- [Fonctionnalités](#-fonctionnalités)
- [Architecture du Projet](#-architecture-du-projet)
- [Prérequis](#-prérequis)
- [Installation en Local](#-installation-en-local)
- [Variables d'Environnement](#-variables-denvironnement)
- [Déploiement en Production (Gratuit)](#-déploiement-en-production-gratuit)
- [API REST — Endpoints](#-api-rest--endpoints)
- [Panneau d'Administration](#-panneau-dadministration)
- [Projets & Compétences](#-projets--compétences)
- [Responsive Design](#-responsive-design)
- [Auteur](#-auteur)

---

## 🎯 Aperçu du Projet

Portfolio professionnel moderne développé en **Angular 17** (frontend) et **Node.js / Express** (backend), avec une base de données **PostgreSQL** gérée par **Prisma ORM**. Il présente mon parcours, mes compétences, mes 19 projets réels GitHub et inclut un **panneau d'administration complet** pour gérer dynamiquement tout le contenu.

> 💡 Le projet est **entièrement déployable gratuitement** sur Neon (base de données), Render (backend) et Vercel (frontend) — sans aucune carte bancaire requise.

---

## 🛠️ Stack Technique

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| **Angular** | 17 | Framework SPA principal |
| **TypeScript** | 5.x | Typage statique |
| **SCSS** | — | Styles & animations |
| **Angular Router** | — | Navigation SPA avec Guards |
| **RxJS** | — | Gestion des états & streams HTTP |

### Backend
| Technologie | Version | Rôle |
|---|---|---|
| **Node.js** | 18 LTS | Runtime serveur |
| **Express.js** | 4.x | Framework API REST |
| **Prisma ORM** | 5.x | Accès base de données typé |
| **PostgreSQL** | 15 | Base de données relationnelle |
| **JWT** | — | Authentification stateless |
| **Bcrypt** | — | Hachage des mots de passe |
| **Cloudinary** | — | Stockage et gestion des médias |
| **Multer** | — | Upload de fichiers (CV, images) |
| **Helmet** | — | Sécurisation des headers HTTP |
| **Express Rate Limit** | — | Protection contre les abus API |
| **Swagger UI** | — | Documentation API interactive |

### Déploiement
| Service | Rôle | Coût |
|---|---|---|
| **Neon.tech** | Base PostgreSQL hébergée | 🆓 Gratuit |
| **Render.com** | Hébergement API backend | 🆓 Gratuit |
| **Vercel** | CDN Frontend Angular | 🆓 Gratuit |
| **Cloudinary** | Médias & images | 🆓 Gratuit |

---

## ✨ Fonctionnalités

### Public
- 🏠 **Page d'accueil** avec statistiques animées, projets mis en avant et CTA
- 👤 **Profil complet** — Bio, expériences professionnelles, formations, certifications, soft skills, langues
- 💻 **Page Projets** — 19 projets réels GitHub avec filtrage par catégorie, recherche dynamique, pagination (4 par défaut) et bouton "Voir plus"
- 🧠 **Compétences** — Barres de niveaux animées, filtrage par catégorie (BI, Data Science, Full Stack, DevOps...)
- 📬 **Formulaire de contact** sécurisé avec validations côté client et serveur
- 📄 **Téléchargement du CV** depuis Cloudinary (téléchargement direct en local)
- 🌙 **Mode Sombre / Clair** avec persistance localStorage

### Administration (protégée par JWT)
- 🔐 **Connexion sécurisée** (email + mot de passe hashé bcrypt)
- ✏️ **Gestion du profil** — Modification de toutes les informations personnelles
- 📁 **Gestion des projets** — Création, édition, suppression et réordonnancement
- 💼 **Gestion des expériences** — CRUD complet avec réorganisation de l'ordre
- 🔧 **Gestion des compétences** — Ajout, suppression et niveaux en pourcentage
- 📨 **Centre de messages** — Lecture des messages du formulaire de contact

---

## 📁 Architecture du Projet

```
Portfolio/
│
├── 📦 backend/                     # API REST Node.js
│   ├── prisma/
│   │   └── schema.prisma           # Schéma BDD (User, Profile, Project, Skill, Experience, ContactMessage)
│   └── src/
│       ├── config/
│       │   ├── cloudinary.js       # Configuration Cloudinary
│       │   └── swagger.js          # Spec OpenAPI / Swagger
│       ├── controllers/            # Logique métier (profile, projects, skills, experiences, auth, contact)
│       ├── middlewares/
│       │   ├── auth.middleware.js  # Vérification JWT
│       │   ├── errorHandler.js     # Gestionnaire global d'erreurs
│       │   └── upload.middleware.js # Multer + Cloudinary
│       ├── prisma/
│       │   └── seed.js             # Données initiales (profil, 19 projets, compétences, expériences)
│       ├── routes/
│       │   └── index.js            # Router principal
│       └── server.js               # Point d'entrée Express
│
├── 🌐 frontend/                    # Application Angular 17
│   └── src/
│       ├── app/
│       │   ├── admin/              # Panneau d'administration (protégé)
│       │   │   ├── admin-layout/
│       │   │   ├── experiences-manager/
│       │   │   ├── projects-manager/
│       │   │   ├── skills-manager/
│       │   │   └── profile-manager/
│       │   ├── components/
│       │   │   ├── navbar/         # Navigation responsive avec menu mobile
│       │   │   └── footer/         # Pied de page
│       │   ├── core/
│       │   │   ├── guards/         # AuthGuard (protection routes admin)
│       │   │   └── models/         # Interfaces TypeScript (Portfolio Models)
│       │   ├── pages/
│       │   │   ├── home/           # Page d'accueil
│       │   │   ├── profile/        # Parcours & compétences
│       │   │   ├── projects/       # Galerie de projets
│       │   │   ├── skills/         # Compétences détaillées
│       │   │   └── contact/        # Formulaire de contact
│       │   └── services/
│       │       ├── api.service.ts  # Tous les appels HTTP backend
│       │       └── auth.service.ts # Authentification JWT
│       ├── environments/
│       │   ├── environment.ts      # Dev (localhost:5000)
│       │   └── environment.prod.ts # Prod (Render URL)
│       └── styles.scss             # Thèmes globaux, variables SCSS, responsive
│
├── 🐳 docker-compose.yml           # PostgreSQL local pour le développement
└── .gitignore
```

---

## 📌 Prérequis

- [Node.js](https://nodejs.org/) `>= 18.x`
- [npm](https://npmjs.com/) `>= 9.x`
- [Angular CLI](https://angular.io/cli) `>= 17`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (pour la base PostgreSQL en local)
- Un compte [Cloudinary](https://cloudinary.com/) gratuit

---

## 💻 Installation en Local

### 1. Cloner le dépôt

```bash
git clone https://github.com/IbrahimaGN/Portfolio.git
cd Portfolio
```

### 2. Démarrer PostgreSQL en local (Docker)

```bash
docker compose up -d
```

### 3. Backend

```bash
cd backend

# Créer le fichier d'environnement
cp .env.example .env
# (Remplir .env avec vos clés)

npm install
npx prisma db push
npm run db:seed
npm run dev
```

> ✅ API disponible sur `http://localhost:5000`
> 📚 Swagger UI : `http://localhost:5000/api-docs`

### 4. Frontend

```bash
cd frontend
npm install
ng serve
```

> ✅ Frontend disponible sur `http://localhost:4200`

---

## 🔑 Variables d'Environnement

Créez un fichier `.env` dans `backend/` :

```env
# Base de données
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/portfolio_db"

# Serveur
PORT=5000
NODE_ENV=development

# JWT
# Au moins 32 caractères. Générer avec : node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=a_remplacer_par_une_chaine_aleatoire_de_64_caracteres

# Compte Administrateur (utilisé lors du seed)
ADMIN_EMAIL=votre@email.com
ADMIN_PASSWORD=a_remplacer
ADMIN_NAME=Votre Nom Complet

# Cloudinary
CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret

# CORS : origines autorisées, séparées par des virgules (obligatoire en production)
CLIENT_URL=http://localhost:4200

# Optionnel
# JWT_EXPIRES_IN=1d        # durée de validité du jeton admin
# SWAGGER_ENABLED=false    # Swagger est désactivé en production sauf si true
# TRUST_PROXY=1            # nombre de proxys devant l'API (Render : 1)
```

> ⚠️ Ne jamais committer `.env` — il est listé dans `.gitignore`.

---

## 🌍 Déploiement en Production (Gratuit — 0€)

| Service | Rôle | Limite gratuite |
|---|---|---|
| **Neon.tech** | PostgreSQL | 0.5 GB stockage, permanent |
| **Render.com** | Backend Node.js | 750h/mois, pas de carte |
| **Vercel** | Frontend Angular | Illimité pour usage perso |

### 🐘 Étape 1 — Neon (Base de données)

1. Créer un compte sur **[neon.tech](https://neon.tech)** via GitHub (aucune carte)
2. Créer un projet `portfolio-db` — Région `Frankfurt`
3. Copier la **Connection String (pooled)**

### ⚙️ Étape 2 — Render (Backend)

1. Créer un compte sur **[render.com](https://render.com)** via GitHub
2. **New Web Service** → dépôt `IbrahimaGN/Portfolio`
3. Configuration :

| Champ | Valeur |
|---|---|
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install && npx prisma generate && npx prisma db push` |
| Start Command | `npm start` |
| Instance Type | `Free` |

4. Ajouter les variables d'environnement : `DATABASE_URL` (Neon), `JWT_SECRET`, `ADMIN_*`, `CLOUDINARY_*`, **`NODE_ENV=production`** et **`CLIENT_URL=https://<votre-site>.vercel.app`** (sans elle, le site Vercel est bloqué par CORS).

> ⚠️ Ne mettez **pas** le seed dans la Build Command : il efface le profil, les expériences, les compétences et les projets. Il refuse d'ailleurs de tourner en production. Pour la toute première initialisation uniquement : `NODE_ENV=development node src/prisma/seed.js` depuis le Shell Render (ou `node src/prisma/seed.js --force`).

### 🚀 Étape 3 — Vercel (Frontend)

1. Créer un compte sur **[vercel.com](https://vercel.com)** via GitHub
2. Importer le dépôt `IbrahimaGN/Portfolio`
3. Configuration :

| Champ | Valeur |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | `Angular` |
| Output Directory | `dist/portfolio-frontend` |

4. Cliquer sur **Deploy** ✅

---

## 📡 API REST — Endpoints

Documentation interactive : `GET /api-docs` (Swagger UI)

### Authentification
| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Connexion (retourne JWT) |
| `GET` | `/api/auth/me` | Profil utilisateur connecté |

### Profil
| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/profile` | Non | Récupérer le profil public |
| `PUT` | `/api/profile` | ✅ | Mettre à jour le profil |
| `POST` | `/api/profile/avatar` | ✅ | Uploader l'avatar |
| `POST` | `/api/profile/cv` | ✅ | Uploader le CV PDF |

### Projets
| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/projects` | Non | Liste de tous les projets |
| `GET` | `/api/projects/:slug` | Non | Détail d'un projet |
| `POST` | `/api/projects` | ✅ | Créer un projet |
| `PUT` | `/api/projects/:id` | ✅ | Modifier un projet |
| `DELETE` | `/api/projects/:id` | ✅ | Supprimer un projet |
| `PUT` | `/api/projects/reorder` | ✅ | Réordonner les projets |

### Compétences & Expériences
| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/skills` | Non | Liste des compétences |
| `GET` | `/api/experiences` | Non | Liste des expériences |
| `PUT` | `/api/experiences/reorder` | ✅ | Réorganiser l'ordre |

### Contact
| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/contact` | Non | Envoyer un message |
| `GET` | `/api/contact` | ✅ | Lire les messages reçus |

---

## 🛡️ Panneau d'Administration

Accessible via `/admin/login` avec les identifiants `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

- Gestion CRUD de toutes les sections du portfolio
- Réordonnancement des expériences et projets
- Upload d'avatar et de CV vers Cloudinary
- Gestion des messages de contact
- Interface responsive mobile/tablette

---

## 💼 Projets & Compétences

**19 projets réels** répartis en 5 catégories :

| Catégorie | Description |
|---|---|
| 🔵 Business Intelligence | Dashboards CODIR Sonatel, Power BI, KPI, Excel |
| 🟣 Data Science & IA | Analyse satisfaction clients, Machine Learning, D3.js |
| 🟠 Data Engineering | Pipeline ETL R, Structuration multi-formats, Projet R |
| 🟢 Full Stack Web | Portfolio, API REST, HTML/CSS |
| 🟡 Mobile | Zento Wallet App (Flutter/Dart) |

---

## 📱 Responsive Design

Optimisé pour tous les appareils, de 320px à 1920px :

| Breakpoint | Appareil cible |
|---|---|
| `≤ 320px` | Très petits smartphones |
| `≤ 480px` | Smartphones standards |
| `≤ 640px` | Grands smartphones |
| `≤ 868px` | Tablettes portrait |
| `≤ 1024px` | Tablettes paysage / petits laptops |
| `> 1024px` | Desktops & grands écrans |

Points clés : menu hamburger mobile, grilles CSS fluides, anti-zoom iOS, filtres tactiles, modales adaptées.

---

## 👤 Auteur

<div align="center">

**Ibrahima GNINGUE**
*Data Analyst • Développeur Full Stack • BI Specialist*

[![GitHub](https://img.shields.io/badge/GitHub-IbrahimaGN-181717?style=for-the-badge&logo=github)](https://github.com/IbrahimaGN)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-ibrahima--gningue-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/ibrahima-gningue)
[![Email](https://img.shields.io/badge/Email-gningkhalilo49@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:gningkhalilo49@gmail.com)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-%2B221_78_518_75_05-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/221785187505)

📍 Dakar, Sénégal — Disponible pour des opportunités Full Stack, Data & BI

⭐ N'hésitez pas à laisser une étoile si ce projet vous a aidé !

</div>
