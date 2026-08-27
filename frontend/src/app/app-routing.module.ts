import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { SkillsComponent } from './pages/skills/skills.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ContactComponent } from './pages/contact/contact.component';

import { AdminLoginComponent } from './admin/login/login.component';
import { AdminLayoutComponent } from './admin/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin/dashboard/dashboard.component';
import { ProjectsManagerComponent } from './admin/projects-manager/projects-manager.component';
import { SkillsManagerComponent } from './admin/skills-manager/skills-manager.component';
import { ExperiencesManagerComponent } from './admin/experiences-manager/experiences-manager.component';
import { ProfileManagerComponent } from './admin/profile-manager/profile-manager.component';
import { MessagesInboxComponent } from './admin/messages-inbox/messages-inbox.component';

import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  // Public Portfolio Pages
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'projects', component: ProjectsComponent },
  { path: 'skills', component: SkillsComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'contact', component: ContactComponent },

  // Admin Login
  { path: 'admin/login', component: AdminLoginComponent },

  // Admin Protected Backoffice
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'projects', component: ProjectsManagerComponent },
      { path: 'skills', component: SkillsManagerComponent },
      { path: 'experiences', component: ExperiencesManagerComponent },
      { path: 'profile', component: ProfileManagerComponent },
      { path: 'messages', component: MessagesInboxComponent }
    ]
  },

  // Fallback
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
