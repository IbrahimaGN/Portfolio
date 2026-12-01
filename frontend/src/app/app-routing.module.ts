import { NgModule, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterModule, Routes, ViewTransitionInfo, provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { SkillsComponent } from './pages/skills/skills.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ContactComponent } from './pages/contact/contact.component';

const routes: Routes = [
  // Pages publiques ; « title » devient le titre de l'onglet du navigateur,
  // « data.description » la description lue par les moteurs de recherche (SeoService)
  { path: '', component: HomeComponent, pathMatch: 'full', title: 'Ibrahima GNINGUE · Data analyst et développeur full stack' },
  {
    path: 'projects', component: ProjectsComponent, title: 'Projets · Ibrahima GNINGUE',
    data: { description: 'Projets d’Ibrahima GNINGUE : tableaux de bord Power BI, pipelines de données, analyses statistiques, applications web et mobiles.' }
  },
  {
    path: 'skills', component: SkillsComponent, title: 'Compétences · Ibrahima GNINGUE',
    data: { description: 'Compétences d’Ibrahima GNINGUE en business intelligence, analyse de données, ingénierie de données et développement full stack.' }
  },
  {
    path: 'profile', component: ProfileComponent, title: 'Parcours · Ibrahima GNINGUE',
    data: { description: 'Parcours d’Ibrahima GNINGUE : expériences en data et BI, formations et certifications.' }
  },
  {
    path: 'contact', component: ContactComponent, title: 'Contact · Ibrahima GNINGUE',
    data: { description: 'Contacter Ibrahima GNINGUE, data analyst et développeur full stack à Dakar, pour un poste ou une mission.' }
  },

  // Administration chargée à la demande : /admin/login (public) et back-office protégé
  // par AuthGuard (voir admin/admin-routing.module.ts)
  { path: 'admin', loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) },

  // Fallback
  { path: '**', redirectTo: '' }
];

// Partie de l'application d'une route : l'administration n'a pas de transition de page (outil de travail)
function estAdmin(racine: ActivatedRouteSnapshot): boolean {
  return racine.firstChild?.routeConfig?.path === 'admin';
}

// Transition de page (API View Transitions) : les animations sont décrites dans styles.scss.
// - Nouvelle page : le défilement revient en haut, sans animation, dès que le DOM est à jour, donc avant
//   la capture du nouvel état (sinon la nouvelle page, montrée en direct, remonterait pendant le fondu).
// - Retour arrière ou avant (position restaurée par le routeur), administration : classe
//   « sans-transition », qui coupe les animations le temps de la transition (skipTransition() rejette
//   une promesse et remplit la console).
// Avec des mouvements réduits, le CSS coupe aussi les animations (media prefers-reduced-motion).
function surTransitionCreee({ transition, from, to }: ViewTransitionInfo): void {
  const navigation = inject(Router).currentNavigation();
  if (navigation?.trigger === 'popstate' || estAdmin(from) || estAdmin(to)) {
    const racine = document.documentElement;
    racine.classList.add('sans-transition');
    transition.finished.finally(() => racine.classList.remove('sans-transition'));
    return;
  }
  if (!navigation?.extractedUrl.fragment) {
    transition.updateCallbackDone.then(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }), () => {});
  }
}

// provideRouter (et non RouterModule.forRoot) pour passer les options de withViewTransitions ;
// RouterModule reste importé pour les directives (routerLink, router-outlet…)
@NgModule({
  imports: [RouterModule],
  exports: [RouterModule],
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      // Pas de transition au premier affichage : seulement entre deux pages
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: surTransitionCreee })
    )
  ]
})
export class AppRoutingModule {}
