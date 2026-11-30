import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing.module';
import { SharedModule } from '../shared/shared.module';

import { AdminLoginComponent } from './login/login.component';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/dashboard.component';
import { ProjectsManagerComponent } from './projects-manager/projects-manager.component';
import { SkillsManagerComponent } from './skills-manager/skills-manager.component';
import { ExperiencesManagerComponent } from './experiences-manager/experiences-manager.component';
import { ProfileManagerComponent } from './profile-manager/profile-manager.component';
import { MessagesInboxComponent } from './messages-inbox/messages-inbox.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { AdminAlertComponent } from './shared/admin-alert.component';
import { PiegeFocusDirective } from './shared/piege-focus.directive';

// Module d'administration chargé à la demande (route /admin) : son code n'est plus
// embarqué dans le bundle du site public. La page de connexion en fait partie car
// elle ne sert qu'aux administrateurs. Ne pas redéclarer provideHttpClient ici : le module
// doit utiliser le HttpClient racine d'AppModule, qui porte l'intercepteur JWT.
@NgModule({
  declarations: [
    AdminLoginComponent,
    AdminLayoutComponent,
    AdminDashboardComponent,
    ProjectsManagerComponent,
    SkillsManagerComponent,
    ExperiencesManagerComponent,
    ProfileManagerComponent,
    MessagesInboxComponent,
    ChangePasswordComponent,
    AdminAlertComponent,
    PiegeFocusDirective
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    AdminRoutingModule
  ]
})
export class AdminModule {}
