# 🚀 Portfolio Frontend - Angular & Docker

Application Frontend moderne, intuitive et réactive conçue avec **Angular** et intégrée dans une architecture conteneurisée avec **Docker & Nginx**.

---

## ✨ Fonctionnalités Principales

### 🌐 Espace Public
- **Design System Futuriste** : Glassmorphism élégant, gradients dynamiques, mode sombre/clair réactif avec mémorisation des préférences.
- **Section Hero Interactive** : Présentation du profil avec badge de statut animé (« *Disponible pour nouvelles opportunités* »), boutons d'appel à l'action (CTA) et liens réseaux sociaux.
- **Statistiques Clés** : Cartes métriques avec compteurs et badges.
- **Showcase Projets** : Filtrage dynamique par catégorie (Web, Mobile, Fullstack, DevOps, IA), barre de recherche temps-réel, tags et modale détaillée avec captures d'écran.
- **Compétences & Stack Technique** : Visualisation par catégorie avec barres de progression animées et labels de maîtrise.
- **Profil & Timeline de Carrière** : Présentation détaillée, historique professionnel et formations sous forme de frise chronologique interactive.
- **Formulaire de Contact Dynamique** : Envoi de message en direct avec alertes de confirmation, validation instantanée et bouton de copie rapide d'adresse email.

### 🛡️ Espace Administration (`/admin`)
- **Authentification Sécurisée (JWT)** : Page de connexion dédiée (`/admin/login`) avec protection de route via `AuthGuard`.
- **Tableau de Bord & Métriques** : Compteurs en temps réel des projets, compétences, expériences et boîte de réception des messages.
- **Gestionnaire de Projets (CRUD)** : Création, modification et suppression de projets avec téléversement d'images sur Cloudinary.
- **Gestionnaire de Compétences (CRUD)** : Ajout de technologies avec curseur de niveau et sélecteur de catégorie.
- **Gestionnaire d'Expériences (CRUD)** : Suivi des postes, entreprises, dates et missions.
- **Éditeur de Profil & Bio** : Mise à jour des informations personnelles, liens sociaux, avatar et CV PDF.
- **Boîte de Réception des Messages** : Consultation des messages reçus via le portfolio, marquage lu/non-lu, réponse par email et suppression.

---

## 🐳 Démarrage avec Docker

Pour lancer l'ensemble de la stack (PostgreSQL + Backend Express + Frontend Angular/Nginx) en une seule commande :

```bash
docker compose up --build
```

- **Frontend** : [http://localhost:4200](http://localhost:4200) ou [http://localhost](http://localhost)
- **Backend API & Swagger** : [http://localhost:5000/api-docs](http://localhost:5000/api-docs)

---

## 💻 Démarrage en Développement Local

### 1. Démarrer le Backend
```bash
cd backend
npm install
npm run dev
```

### 2. Démarrer le Frontend Angular
```bash
cd frontend
npm install
npm start
```

L'application sera accessible sur `http://localhost:4200`.

---

## 🔑 Identifiants Admin par Défaut
- **Email** : `admin@portfolio.com`
- **Mot de passe** : `AdminPassword123!`
