<div align="center">

# 🚀 Portfolio — Ibrahima GNINGUE

### Data Analyst • Développeur Full Stack • Business Intelligence

[![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.io/)
[![Node.js](https://img.shields.io/badge/Node.js-22_%7C_24-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-✓-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)

**Portfolio personnel full stack avec panneau d'administration — 100% open source, déployable gratuitement**

[🌐 Voir le Portfolio en ligne](https://ibrahima-devdata.vercel.app) • [📖 API REST](#-api-rest--endpoints) • [📂 Dépôt GitHub](https://github.com/IbrahimaGN/Portfolio)

</div>

---

## 📋 Table des Matières

- [Aperçu du Projet](#-aperçu-du-projet)
- [Stack Technique](#-stack-technique)
- [Fonctionnalités](#-fonctionnalités)
- [Design et accessibilité](#-design-et-accessibilité)
- [Architecture du Projet](#-architecture-du-projet)
- [Prérequis](#-prérequis)
- [Installation en Local](#-installation-en-local)
- [Variables d'Environnement](#-variables-denvironnement)
- [Déploiement en Production (Gratuit)](#-déploiement-en-production-gratuit)
- [API REST — Endpoints](#-api-rest--endpoints)
- [Panneau d'Administration](#-panneau-dadministration)
- [Projets & Compétences](#-projets--compétences)
- [Auteur](#-auteur)

---

## 🎯 Aperçu du Projet

Portfolio professionnel moderne développé en **Angular 22** (frontend) et **Node.js / Express** (backend), avec une base de données **PostgreSQL** gérée par **Prisma ORM**. Il présente mon parcours, mes compétences, mes 19 projets réels GitHub et inclut un **panneau d'administration complet** pour gérer dynamiquement tout le contenu.

> 💡 Le projet est **entièrement déployable gratuitement** sur Neon (base de données), Render (backend) et Vercel (frontend) — sans aucune carte bancaire requise.

---

## 🛠️ Stack Technique

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| **Angular** | 22.3 | Framework SPA principal (NgModule, zone.js 0.15, builder `application` / esbuild) |
| **TypeScript** | 6.0 | Typage statique |
| **SCSS** | — | Jetons de la charte graphique, thèmes clair et sombre |
| **Angular Router** | — | Navigation SPA avec Guards |
| **RxJS** | — | Gestion des états & streams HTTP |

### Backend
| Technologie | Version | Rôle |
|---|---|---|
| **Node.js** | 22 LTS | Runtime serveur |
| **Express.js** | 4.x | Framework API REST |
| **Prisma ORM** | 5.x | Accès base de données typé, migrations versionnées |
| **PostgreSQL** | 16 | Base de données relationnelle |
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
- 🏠 **Page d'accueil** — présentation, chiffres clés, projets mis en avant et contact
- 👤 **Parcours** — Expériences professionnelles, formations et certifications
- 💻 **Page Projets** — 19 projets réels GitHub avec filtrage par catégorie, recherche dynamique, affichage par 6 avec un bouton « Voir plus »
- 🧠 **Compétences** — Niveaux par compétence, filtrage par catégorie (BI, Data Science, Full Stack, DevOps...)
- 📬 **Formulaire de contact** sécurisé avec validations côté client et serveur
- 📄 **Téléchargement du CV** depuis Cloudinary (téléchargement direct en local)
- 🌙 **Thèmes clair et sombre** — suit le réglage du système, ou le choix du visiteur (enregistré dans le navigateur)
- 🔎 **Référencement** — titre, description et lien canonique par page, aperçu de partage (Open Graph) commun au site, administration exclue de l'indexation, `robots.txt` et `sitemap.xml`

### Administration (protégée par JWT)
- 🔐 **Connexion sécurisée** (email + mot de passe hashé bcrypt)
- ✏️ **Gestion du profil** — Modification de toutes les informations personnelles
- 📁 **Gestion des projets** — Création, édition, suppression et réordonnancement
- 💼 **Gestion des expériences** — CRUD complet avec réorganisation de l'ordre
- 🔧 **Gestion des compétences** — Ajout, suppression et niveaux en pourcentage
- 📨 **Centre de messages** — Lecture des messages du formulaire de contact, statut lu / non lu
- 🔑 **Changement du mot de passe** administrateur

---

## 🎨 Design et accessibilité

Look expressif sur le site public : accent cobalt complété par un violet et un cyan, dégradés de marque (titre d'accueil, boutons principaux), lueurs de fond, barre de navigation en verre dépoli une fois la page défilée, cartes en relief. L'administration reprend les mêmes couleurs mais reste sobre (pas d'effets ni d'animations décoratives).

| Élément | Choix |
|---|---|
| **Polices** | Schibsted Grotesk (titres), IBM Plex Sans (texte), IBM Plex Mono (données, dates) |
| **Thèmes** | Clair et sombre, mêmes jetons de couleur (`--fond`, `--surface`, `--encre`, `--accent`…) redéfinis sous `html.dark` ; un script dans `index.html` applique le thème avant le démarrage d'Angular (pas de flash) |
| **Icônes** | SVG intégrés via le composant `app-icone` ([Lucide](https://lucide.dev), licence ISC, et [Simple Icons](https://simpleicons.org), CC0), sans police d'icônes |
| **Espacements** | Grille de 4 px, rayons de 6 à 24 px |
| **Animations** | Révélation en cascade au défilement, compteurs, parallaxe de l'en-tête, inclinaison et effet magnétique au survol (souris uniquement), bandeau de technologies avec bouton pause, transitions entre pages (View Transitions), barre de progression de lecture. Directives dans `src/app/shared/animations/`, uniquement `transform`/`opacity` (pas de décalage de mise en page) |

**Responsive** : menu repliable sous 768 px (site public et administration), grilles fluides, tableaux de l'administration présentés en fiches dans les conteneurs étroits (requêtes de conteneur), messagerie en deux colonnes à partir de 1024 px.

**Accessibilité** : navigation complète au clavier (focus visible, focus déplacé vers le contenu après une navigation depuis le menu mobile, fenêtres modales qui gardent le focus et le rendent à la fermeture), libellés reliés à chaque champ et erreurs annoncées sous le champ, contrastes d'au moins 4,5:1 dans les deux thèmes (mesurés sur le rendu réel, lueurs comprises), toutes les animations désactivées si le système demande moins de mouvement, contenu visible sans JavaScript, aucun mouvement de plus de 5 s sans moyen de l'arrêter.

---

## 📁 Architecture du Projet

```
Portfolio/
│
├── 📦 backend/                     # API REST Node.js
│   ├── prisma/
│   │   ├── schema.prisma           # Schéma BDD (User, Profile, Project, Skill, Experience, ContactMessage)
│   │   └── migrations/             # Migrations SQL versionnées (0_init = schéma initial)
│   └── src/
│       ├── config/
│       │   ├── cloudinary.js       # Configuration Cloudinary
│       │   └── swagger.js          # Spec OpenAPI / Swagger
│       ├── controllers/            # Logique métier (profile, projects, skills, experiences, auth, contact)
│       ├── middlewares/
│       │   ├── auth.js             # Vérification JWT (protect)
│       │   ├── errorHandler.js     # Gestionnaire global d'erreurs
│       │   ├── rateLimiters.js     # Limiteurs de requêtes
│       │   └── upload.js           # Multer + Cloudinary
│       ├── prisma/
│       │   └── seed.js             # Données initiales (profil, 19 projets, compétences, expériences)
│       ├── routes/
│       │   └── index.js            # Router principal
│       └── server.js               # Point d'entrée Express
│
├── 🌐 frontend/                    # Application Angular 22
│   └── src/
│       ├── app/
│       │   ├── admin/              # Panneau d'administration (chargé à la demande, protégé)
│       │   │   ├── login/ · admin-layout/ · dashboard/
│       │   │   ├── projects-manager/ · skills-manager/ · experiences-manager/
│       │   │   ├── profile-manager/ · messages-inbox/ · change-password/
│       │   │   └── shared/         # Alertes, compteur de non-lus, piège à focus des modales
│       │   ├── components/
│       │   │   ├── navbar/         # Navigation responsive avec menu mobile
│       │   │   └── footer/         # Pied de page
│       │   ├── core/
│       │   │   ├── constants/      # Liens de contact (WhatsApp, téléphone), niveaux de compétence
│       │   │   ├── guards/         # AuthGuard (protection routes admin)
│       │   │   └── models/         # Interfaces TypeScript (Portfolio Models)
│       │   ├── pages/
│       │   │   ├── home/           # Page d'accueil
│       │   │   ├── profile/        # Parcours & compétences
│       │   │   ├── projects/       # Galerie de projets
│       │   │   ├── skills/         # Compétences détaillées
│       │   │   └── contact/        # Formulaire de contact
│       │   ├── shared/             # Icônes SVG (app-icone), carte de projet
│       │   └── services/
│       │       ├── api.service.ts  # Tous les appels HTTP backend
│       │       ├── auth.service.ts # Authentification JWT
│       │       ├── seo.service.ts  # Description, lien canonique et Open Graph par page
│       │       └── theme.service.ts # Thème clair / sombre
│       ├── environments/
│       │   ├── environment.ts        # Dev (localhost:5000)
│       │   ├── environment.prod.ts   # Prod (Render URL)
│       │   └── environment.docker.ts # Docker (/api, proxifié par Nginx vers le backend local)
│       ├── styles.scss             # Jetons de la charte (couleurs des deux thèmes, typo, espacements), classes communes
│       ├── styles/_admin.scss      # Classes communes de l'administration
│       └── robots.txt · sitemap.xml
│
├── 🐳 docker-compose.yml           # Stack locale complète (PostgreSQL 16 + backend + frontend Nginx)
└── .gitignore
```

---

## 📌 Prérequis

- [Node.js](https://nodejs.org/) `22.x` pour le backend (champ `engines` de `backend/package.json`, image Docker `node:22-slim`, Render)
- Node.js `24.x` pour le frontend (champ `engines` de `frontend/package.json`, image Docker `node:24-alpine`, Vercel) : Angular 22 exige Node `^22.22.3`, `^24.15.0` ou `>= 26` et refuse de démarrer sur une 22 plus ancienne
- [npm](https://npmjs.com/) `>= 9.x`
- Angular CLI 22.3 : celle du projet, via `npx ng` (aucune installation globale nécessaire)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (base PostgreSQL locale ou stack complète)
- Un compte [Cloudinary](https://cloudinary.com/) gratuit

---

## 💻 Installation en Local

### 1. Cloner le dépôt

```bash
git clone https://github.com/IbrahimaGN/Portfolio.git
cd Portfolio
```

> 🐳 Le projet n'a qu'**un seul** `docker-compose.yml`, à la racine. Il décrit la stack complète (`postgres`, `backend`, `frontend`) ; on peut n'en démarrer que la base. Les ports ne sont publiés que sur `127.0.0.1` : PostgreSQL `5433`, API `5000`, frontend Docker `4200`.

### 2. Démarrer PostgreSQL en local (Docker)

```bash
# Depuis la racine
docker compose up -d postgres
# ou depuis backend/ : npm run db:up   (arrêt : npm run db:down)
```

Le mot de passe PostgreSQL vient de la variable `POSTGRES_PASSWORD` (shell ou fichier `.env` à la racine), avec `portfolio_password_123` par défaut. Il n'est pris en compte qu'à la **création** du volume `portfolio_postgres_data` : si vous le changez ensuite, le mot de passe réel de la base ne change pas.

### 3. Backend

```bash
cd backend

# Créer le fichier d'environnement
cp .env.example .env
# (Remplir .env avec vos clés ; DATABASE_URL et DIRECT_URL pointent sur localhost:5433)

npm install
npm run db:deploy     # applique les migrations de prisma/migrations
npm run db:seed       # première initialisation uniquement : efface et recrée le contenu
npm run dev
```

> ✅ API disponible sur `http://localhost:5000`
> 📚 Swagger UI : `http://localhost:5000/api-docs`

**Base créée avant les migrations** (schéma appliqué par l'ancien `prisma db push`, cas du volume Docker existant) : `migrate deploy` refuserait une base non vide (erreur `P3005`). Marquez une seule fois la migration initiale comme déjà appliquée, puis déployez normalement :

```bash
npm run db:baseline   # = prisma migrate resolve --applied 0_init (une seule fois par base)
npm run db:deploy
```

### 4. Frontend

```bash
cd frontend
npm install
npx ng serve
```

> ✅ Frontend disponible sur `http://localhost:4200` (API appelée sur `http://localhost:5000/api`). Si le conteneur `portfolio_frontend` tourne déjà sur ce port, arrêtez-le d'abord : `docker compose stop frontend`.

### 5. Variante : stack complète dans Docker

```bash
# Depuis la racine
docker compose up -d --build

# Les migrations ne sont PAS appliquées automatiquement au démarrage du conteneur :
docker compose exec backend npx prisma migrate deploy
# (volume créé avant les migrations : une seule fois avant, docker compose exec backend npx prisma migrate resolve --applied 0_init)
```

- Frontend : `http://localhost:4200`. L'image est construite avec `--configuration docker` (`environment.docker.ts`, `apiUrl: '/api'`) : Nginx proxifie `/api/` vers `http://backend:5000/api/`, le frontend Docker appelle donc le **backend local** et non l'API Render.
- Le backend lit `backend/.env`, mais `DATABASE_URL` et `DIRECT_URL` y sont remplacées par l'adresse interne `postgres:5432`.
- Postgres dispose d'un `healthcheck` (`pg_isready`) : le backend ne démarre qu'une fois la base prête.

### 6. Modifier le schéma de la base

1. Modifier `backend/prisma/schema.prisma`.
2. Générer et appliquer la migration sur la base locale :
   ```bash
   cd backend
   npm run db:migrate -- --name ajout_xxx
   ```
   Cela crée `prisma/migrations/<horodatage>_ajout_xxx/migration.sql`, l'applique et régénère le client Prisma.
3. Committer le schéma **et** le dossier `prisma/migrations/`.
4. Au déploiement, Render applique les migrations en attente (`prisma migrate deploy`).

> ⚠️ `npm run db:push` (`prisma db push`) est **réservé au prototypage** sur une base jetable : il ne crée aucune migration et désynchronise l'historique. Ne l'utilisez jamais sur Neon. De même, `db:migrate` (`migrate dev`) ne se lance qu'en local, jamais sur la base de production.

---

## 🔑 Variables d'Environnement

Créez un fichier `.env` dans `backend/` (modèle : `backend/.env.example`) :

```env
# Base de données (PostgreSQL du docker-compose.yml racine, port publié 5433)
DATABASE_URL="postgresql://portfolio_user:portfolio_password_123@localhost:5433/portfolio_db?schema=public"
# URL directe pour Prisma Migrate : en local, même valeur que DATABASE_URL
DIRECT_URL="postgresql://portfolio_user:portfolio_password_123@localhost:5433/portfolio_db?schema=public"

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
# TRUST_PROXY=3            # nombre de proxys devant l'API (Render : Cloudflare + 2 proxys = 3)
```

> ⚠️ Ne jamais committer `.env` — il est listé dans `.gitignore`.

**`DATABASE_URL` / `DIRECT_URL`** :

| Variable | Utilisée par | Local (Docker) | Neon (production) |
|---|---|---|---|
| `DATABASE_URL` | l'application (Prisma Client) | `...@localhost:5433/portfolio_db` | URL **poolée** (hôte en `-pooler`) |
| `DIRECT_URL` | Prisma Migrate (`migrate dev`/`deploy`/`resolve`, `db push`) | même valeur que `DATABASE_URL` | même URL **sans** `-pooler` dans le nom d'hôte |

`DIRECT_URL` est déclarée dans le `datasource` du schéma (`directUrl`) : toutes les commandes Prisma qui lisent la configuration de la base (`migrate *`, `db push`, `validate`, `studio`) échouent avec l'erreur `P1012 Environment variable not found: DIRECT_URL` si elle manque. `prisma generate` et l'API en fonctionnement n'en ont pas besoin.

Côté Docker, `POSTGRES_PASSWORD` (facultative, shell ou `.env` racine) fixe le mot de passe PostgreSQL du `docker-compose.yml` ; s'il diffère de la valeur par défaut, reportez-le dans `DATABASE_URL`/`DIRECT_URL` de `backend/.env`.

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
3. Copier les **deux** Connection Strings :
   - **poolée** (option *Connection pooling* activée, hôte en `...-pooler...`) → `DATABASE_URL`
   - **directe** (même URL sans `-pooler`) → `DIRECT_URL`, utilisée par les migrations

#### Baseline unique de la base Neon existante

Le schéma de Neon a été créé par `prisma db push`, sans historique de migrations. Avant de passer Render sur `prisma migrate deploy`, il faut marquer **une seule fois** la migration initiale `0_init` comme déjà appliquée, depuis votre poste :

```bash
cd backend

# 1. Contrôle (lecture seule) : doit afficher "No difference detected."
DATABASE_URL="<neon poolée>" DIRECT_URL="<neon sans -pooler>" npx prisma migrate diff --from-url "<neon sans -pooler>" --to-schema-datamodel prisma/schema.prisma --exit-code

# 2. Baseline (une seule fois)
DATABASE_URL="<neon poolée>" DIRECT_URL="<neon sans -pooler>" npx prisma migrate resolve --applied 0_init

# 3. Vérification : "Database schema is up to date!"
DATABASE_URL="<neon poolée>" DIRECT_URL="<neon sans -pooler>" npx prisma migrate status
```

En PowerShell : `$env:DATABASE_URL="<neon poolée>"; $env:DIRECT_URL="<neon sans -pooler>"`, puis les mêmes commandes `npx prisma ...`, et enfin `Remove-Item Env:DATABASE_URL, Env:DIRECT_URL`. Les variables définies ainsi priment sur celles de `backend/.env`.

> 🔒 Les URL tapées dans le terminal restent dans l'historique PowerShell (`(Get-PSReadLineOption).HistorySavePath`). Après la baseline, supprimez-y les lignes concernées.

#### Ordre de bascule pour un déploiement Render existant

1. Baseline Neon ci-dessus (contrôle → `resolve` → `status`).
2. Sur Render, ajouter `DIRECT_URL` (sans effet sur la version en ligne).
3. Sur Render, remplacer la Build Command par `npm install && npx prisma migrate deploy`.
4. Pousser le code.

Si un build échoue (`P1012` : `DIRECT_URL` manquante, `P3005` : baseline non faite), Render garde la version précédente en ligne : corrigez puis relancez *Manual Deploy*.

> ⚠️ Si l'étape 1 affiche des différences, n'exécutez pas la baseline : la base Neon ne correspond pas à `0_init` et il faut d'abord comprendre l'écart. Si la Build Command est changée **avant** la baseline, `migrate deploy` échoue avec `P3005` (base non vide).

### ⚙️ Étape 2 — Render (Backend)

1. Créer un compte sur **[render.com](https://render.com)** via GitHub
2. **New Web Service** → dépôt `IbrahimaGN/Portfolio`
3. Configuration :

| Champ | Valeur |
|---|---|
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install && npx prisma migrate deploy` |
| Start Command | `npm start` |
| Instance Type | `Free` |

   - Le CLI `prisma` est une dépendance de production (fixée en 5.22.0) : avec `NODE_ENV=production`, `npm install` n'installe pas les devDependencies.
   - `npm install` génère le client Prisma (script `postinstall`), `prisma migrate deploy` applique les migrations en attente de `prisma/migrations/` (aucune action s'il n'y en a pas).
   - Version de Node : Render lit le champ `"engines": { "node": "22.x" }` de `backend/package.json`.

4. Ajouter les variables d'environnement : `DATABASE_URL` (Neon, URL poolée), **`DIRECT_URL`** (Neon, URL sans `-pooler` ; sans elle la Build Command échoue en `P1012`), `JWT_SECRET`, `ADMIN_*`, `CLOUDINARY_*`, **`NODE_ENV=production`** et **`CLIENT_URL=https://<votre-site>.vercel.app`** (sans elle, le site Vercel est bloqué par CORS).

> ⚠️ Ne mettez **pas** le seed dans la Build Command : il efface le profil, les expériences, les compétences et les projets. Il refuse d'ailleurs de tourner en production. Pour la toute première initialisation uniquement : `NODE_ENV=development node src/prisma/seed.js` depuis le Shell Render (ou `node src/prisma/seed.js --force`).

### 🚀 Étape 3 — Vercel (Frontend)

1. Créer un compte sur **[vercel.com](https://vercel.com)** via GitHub
2. Importer le dépôt `IbrahimaGN/Portfolio`
3. Configuration :

| Champ | Valeur |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | `Other` |
| Output Directory | `dist/portfolio-frontend` |

4. Cliquer sur **Deploy** ✅

`frontend/vercel.json` utilise la syntaxe `routes` (la seule qui permet de répondre 404) :
- en-têtes de sécurité (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) partout, et `X-Robots-Tag: noindex, nofollow` sur `/admin` ;
- fichier existant servi tel quel ; adresse sans point (route Angular) renvoyée vers `/index.html` ; fichier absent (adresse avec un point) en **404** avec `src/404.html`. Vercel reconnaît Angular dans `package.json`, même avec le préréglage `Other`, et ajouterait sinon un renvoi de tout fichier absent vers `index.html` ;
- cache long `immutable` (phase `hit`, donc jamais sur une 404) sur les fichiers `.js`/`.css` hachés par Angular (builder `application` : `main-XXXXXXXX.js`, `chunk-XXXXXXXX.js`, `polyfills-XXXXXXXX.js`, `styles-XXXXXXXX.css`, générés directement dans `dist/portfolio-frontend`, jamais `index.html`).

> ⚠️ `routes` ne peut pas être combiné avec `headers`, `rewrites`, `redirects`, `cleanUrls` ou `trailingSlash` dans `vercel.json` : le déploiement échouerait. Tout ajout passe par `routes`. `frontend/nginx.conf` (Docker) applique les mêmes règles. Le build Vercel utilise la configuration `production` (`environment.prod.ts`, API Render).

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
