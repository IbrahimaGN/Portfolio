import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AdminLoginComponent } from './login/login.component';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/dashboard.component';
import { ProjectsManagerComponent } from './projects-manager/projects-manager.component';
import { SkillsManagerComponent } from './skills-manager/skills-manager.component';
import { ExperiencesManagerComponent } from './experiences-manager/experiences-manager.component';
import { ProfileManagerComponent } from './profile-manager/profile-manager.component';
import { MessagesInboxComponent } from './messages-inbox/messages-inbox.component';
import { ChangePasswordComponent } from './change-password/change-password.component';

import { AuthGuard } from '../core/guards/auth.guard';

// Routes relatives à /admin (module chargé à la demande depuis app-routing.module.ts) ;
// « title » devient le titre de l'onglet, au même format que les routes publiques
const routes: Routes = [
  // Connexion : accessible sans authentification (déclarée avant la route protégée)
  { path: 'login', component: AdminLoginComponent, title: 'Connexion · Administration' },

  // Back-office protégé
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    // Revérifie le jeton (expiration) à chaque navigation entre les pages de l'admin
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent, title: 'Tableau de bord · Administration' },
      { path: 'projects', component: ProjectsManagerComponent, title: 'Projets · Administration' },
      { path: 'skills', component: SkillsManagerComponent, title: 'Compétences · Administration' },
      { path: 'experiences', component: ExperiencesManagerComponent, title: 'Parcours · Administration' },
      { path: 'profile', component: ProfileManagerComponent, title: 'Profil · Administration' },
      { path: 'messages', component: MessagesInboxComponent, title: 'Messages · Administration' },
      { path: 'password', component: ChangePasswordComponent, title: 'Mot de passe · Administration' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule {}
