import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { SkillsComponent } from './pages/skills/skills.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ContactComponent } from './pages/contact/contact.component';

const routes: Routes = [
  // Pages publiques ; « title » devient le titre de l'onglet du navigateur
  { path: '', component: HomeComponent, pathMatch: 'full', title: 'Ibrahima GNINGUE · Data analyst et développeur full stack' },
  { path: 'projects', component: ProjectsComponent, title: 'Projets · Ibrahima GNINGUE' },
  { path: 'skills', component: SkillsComponent, title: 'Compétences · Ibrahima GNINGUE' },
  { path: 'profile', component: ProfileComponent, title: 'Parcours · Ibrahima GNINGUE' },
  { path: 'contact', component: ContactComponent, title: 'Contact · Ibrahima GNINGUE' },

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
