import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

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

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
