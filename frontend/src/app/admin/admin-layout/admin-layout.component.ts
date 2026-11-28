import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ThemeService } from '../../services/theme.service';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

@Component({
  selector: 'app-admin-layout',
  template: `
    <div class="admin-container">
      <!-- SIDEBAR -->
      <aside class="admin-sidebar glass-card">
        <div class="sidebar-header">
          <div class="admin-logo">
            <span class="logo-badge"><app-icone nom="zap"></app-icone></span>
            <span class="logo-title">Admin<span class="text-gradient">Panel</span></span>
          </div>
        </div>
    
        <nav class="sidebar-nav">
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-item">
            <app-icone nom="chart-pie"></app-icone>
            <span>Tableau de bord</span>
          </a>
          <a routerLink="/admin/projects" routerLinkActive="active" class="nav-item">
            <app-icone nom="laptop"></app-icone>
            <span>Projets</span>
          </a>
          <a routerLink="/admin/skills" routerLinkActive="active" class="nav-item">
            <app-icone nom="cpu"></app-icone>
            <span>Compétences</span>
          </a>
          <a routerLink="/admin/experiences" routerLinkActive="active" class="nav-item">
            <app-icone nom="briefcase"></app-icone>
            <span>Expériences</span>
          </a>
          <a routerLink="/admin/profile" routerLinkActive="active" class="nav-item">
            <app-icone nom="user-cog"></app-icone>
            <span>Profil & Bio</span>
          </a>
          <a routerLink="/admin/messages" routerLinkActive="active" class="nav-item">
            <app-icone nom="inbox"></app-icone>
            <span>Messages</span>
            @if (unreadCount > 0) {
              <span class="unread-pill" [attr.aria-label]="unreadCount + ' message(s) non lu(s)'">{{ unreadCount }}</span>
            }
          </a>
          <a routerLink="/admin/password" routerLinkActive="active" class="nav-item">
            <app-icone nom="key-round"></app-icone>
            <span>Mot de passe</span>
          </a>
        </nav>
    
        <div class="sidebar-footer">
          <a routerLink="/" class="nav-item public-link" title="Voir le site public">
            <app-icone nom="external-link"></app-icone>
            <span>Voir le site</span>
          </a>
          <button type="button" (click)="toggleTheme()" class="nav-item" [attr.aria-label]="isDark ? 'Passer en mode clair' : 'Passer en mode sombre'">
            <app-icone [nom]="isDark ? 'sun' : 'moon'"></app-icone>
            <span>{{ isDark ? 'Mode clair' : 'Mode sombre' }}</span>
          </button>
          <button type="button" (click)="logout()" class="nav-item logout-btn" title="Se déconnecter">
            <app-icone nom="log-out"></app-icone>
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    
      <!-- MAIN CONTENT -->
      <main class="admin-content">
        <router-outlet></router-outlet>
      </main>
    
      <app-admin-alert></app-admin-alert>
    </div>
    `,
  styles: [`
    .admin-container {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 1.5rem;
      min-height: 85vh;
      margin-bottom: 2rem;
      width: 100%;

      @media (max-width: 868px) {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
    }

    .admin-sidebar {
      padding: 1.5rem 1rem;
      display: flex;
      flex-direction: column;
      height: fit-content;
      position: sticky;
      top: 1.5rem;

      @media (max-width: 868px) {
        position: relative;
        top: 0;
        padding: 1rem;
      }
    }

    .sidebar-header {
      padding-bottom: 1.25rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid var(--glass-border);

      @media (max-width: 868px) {
        padding-bottom: 0.75rem;
        margin-bottom: 0.75rem;
      }
    }

    .admin-logo {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-weight: 800;
      font-size: 1.15rem;
    }

    .logo-badge {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: var(--gradient-main);
      color: var(--sur-accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      flex: 1;

      @media (max-width: 868px) {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 0.625rem;
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-weight: 600;
      transition: all 0.2s;
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      text-align: left;

      app-icone {
        font-size: 1rem;
        width: 1.25rem;
      }

      &:hover {
        background: rgba(99, 102, 241, 0.08);
        color: var(--text-primary);
      }

      &.active {
        background: var(--gradient-main);
        color: var(--sur-accent);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
      }

      @media (max-width: 868px) {
        width: auto;
        padding: 0.5rem 0.85rem;
        font-size: 0.825rem;
        gap: 0.5rem;
      }
    }

    .unread-pill {
      margin-left: auto;
      background: var(--accent-danger);
      color: var(--sur-accent);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 9999px;

      @media (max-width: 868px) {
        margin-left: 0.35rem;
      }
    }

    .sidebar-footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--glass-border);
      display: flex;
      flex-direction: column;
      gap: 0.35rem;

      @media (max-width: 868px) {
        margin-top: 1rem;
        padding-top: 0.75rem;
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: space-between;
      }
    }

    .public-link {
      color: var(--accent-secondary);
    }

    .logout-btn {
      color: #f87171;
      &:hover {
        background: rgba(239, 68, 68, 0.15);
        color: #ef4444;
      }
    }

    .admin-content {
      min-width: 0;
      width: 100%;
      overflow-x: hidden;
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  unreadCount = 0;
  isDark = true;

  private abonnements = new Subscription();

  constructor(
    private authService: AuthService,
    private api: ApiService,
    private router: Router,
    private themeService: ThemeService,
    private alertService: AdminAlertService,
    private nonLusService: MessagesNonLusService
  ) {}

  ngOnInit(): void {
    this.abonnements.add(this.nonLusService.nonLus$.subscribe(n => this.unreadCount = n));
    this.abonnements.add(this.themeService.isDark$.subscribe(dark => this.isDark = dark));

    this.api.getMessages().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.nonLusService.definir(res.data.filter(m => !m.isRead).length);
        }
      },
      error: err => this.alertService.erreurHttp(err, 'Impossible de récupérer le nombre de messages non lus.')
    });
  }

  ngOnDestroy(): void {
    this.abonnements.unsubscribe();
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/admin/login']);
  }
}
