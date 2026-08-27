import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Components
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';

// Public Pages
import { HomeComponent } from './pages/home/home.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { SkillsComponent } from './pages/skills/skills.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ContactComponent } from './pages/contact/contact.component';

// Admin Pages
import { AdminLoginComponent } from './admin/login/login.component';
import { AdminLayoutComponent } from './admin/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin/dashboard/dashboard.component';
import { ProjectsManagerComponent } from './admin/projects-manager/projects-manager.component';
import { SkillsManagerComponent } from './admin/skills-manager/skills-manager.component';
import { ExperiencesManagerComponent } from './admin/experiences-manager/experiences-manager.component';
import { ProfileManagerComponent } from './admin/profile-manager/profile-manager.component';
import { MessagesInboxComponent } from './admin/messages-inbox/messages-inbox.component';

// Services, Guards & Interceptors
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';
import { ThemeService } from './services/theme.service';
import { AuthGuard } from './core/guards/auth.guard';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    FooterComponent,
    HomeComponent,
    ProjectsComponent,
    SkillsComponent,
    ProfileComponent,
    ContactComponent,
    AdminLoginComponent,
    AdminLayoutComponent,
    AdminDashboardComponent,
    ProjectsManagerComponent,
    SkillsManagerComponent,
    ExperiencesManagerComponent,
    ProfileManagerComponent,
    MessagesInboxComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    AppRoutingModule
  ],
  providers: [
    ApiService,
    AuthService,
    ThemeService,
    AuthGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
