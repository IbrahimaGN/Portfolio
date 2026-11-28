import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ContactMessage } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <div class="dashboard-page animate-fade-in">
      <div class="page-heading">
        <h1 class="page-title">Tableau de <span class="text-gradient">Bord</span></h1>
        <p class="page-subtitle">Vue d'ensemble et statistiques de votre portfolio</p>
      </div>
    
      <!-- METRIC STATS -->
      <div class="metrics-grid">
        <div class="metric-card glass-card">
          <div class="metric-icon projects-icon"><app-icone nom="laptop"></app-icone></div>
          <div class="metric-info">
            <span class="metric-count">{{ projectsCount ?? '—' }}</span>
            <span class="metric-label">Projets créés</span>
          </div>
          <a routerLink="/admin/projects" class="metric-link" aria-label="Gérer les projets"><app-icone nom="arrow-right"></app-icone></a>
        </div>
    
        <div class="metric-card glass-card">
          <div class="metric-icon skills-icon"><app-icone nom="cpu"></app-icone></div>
          <div class="metric-info">
            <span class="metric-count">{{ skillsCount ?? '—' }}</span>
            <span class="metric-label">Compétences</span>
          </div>
          <a routerLink="/admin/skills" class="metric-link" aria-label="Gérer les compétences"><app-icone nom="arrow-right"></app-icone></a>
        </div>
    
        <div class="metric-card glass-card">
          <div class="metric-icon exp-icon"><app-icone nom="briefcase"></app-icone></div>
          <div class="metric-info">
            <span class="metric-count">{{ experiencesCount ?? '—' }}</span>
            <span class="metric-label">Expériences</span>
          </div>
          <a routerLink="/admin/experiences" class="metric-link" aria-label="Gérer les expériences"><app-icone nom="arrow-right"></app-icone></a>
        </div>
    
        <div class="metric-card glass-card">
          <div class="metric-icon messages-icon"><app-icone nom="inbox"></app-icone></div>
          <div class="metric-info">
            <span class="metric-count">{{ unreadMessagesCount ?? '—' }}</span>
            <span class="metric-label">Messages non lus</span>
          </div>
          <a routerLink="/admin/messages" class="metric-link" aria-label="Voir les messages"><app-icone nom="arrow-right"></app-icone></a>
        </div>
      </div>
    
      <!-- QUICK ACTIONS -->
      <div class="quick-actions glass-card">
        <h3>Actions Rapides</h3>
        <div class="actions-buttons-row">
          <a routerLink="/admin/projects" class="btn-primary">
            <app-icone nom="plus"></app-icone> Nouveau Projet
          </a>
          <a routerLink="/admin/skills" class="btn-secondary">
            <app-icone nom="plus"></app-icone> Nouvelle Compétence
          </a>
          <a routerLink="/admin/experiences" class="btn-secondary">
            <app-icone nom="plus"></app-icone> Nouvelle Expérience
          </a>
          <a routerLink="/admin/profile" class="btn-outline">
            <app-icone nom="user-pen"></app-icone> Modifier Profil
          </a>
        </div>
      </div>
    
      <!-- RECENT MESSAGES -->
      <div class="recent-messages glass-card">
        <div class="section-title-row">
          <h3>Derniers Messages Reçus</h3>
          <a routerLink="/admin/messages" class="see-all-link">Voir tous les messages</a>
        </div>
    
        @if (messagesError) {
          <div class="no-messages">
            <app-icone nom="triangle-alert" class="text-muted"></app-icone>
            <p>Impossible de charger les messages pour le moment.</p>
          </div>
        }
    
        @if (!messagesError && recentMessages.length === 0) {
          <div class="no-messages">
            <app-icone nom="inbox" class="text-muted"></app-icone>
            <p>Aucun message reçu pour le moment.</p>
          </div>
        }
    
        @if (recentMessages.length > 0) {
          <div class="messages-list">
            @for (msg of recentMessages; track msg.id) {
              <div class="message-row" [class.unread]="!msg.isRead">
                <div class="msg-avatar">{{ msg.name.charAt(0) }}</div>
                <div class="msg-details">
                  <div class="msg-header-info">
                    <span class="msg-sender">{{ msg.name }}</span>
                    <span class="msg-email">&lt;{{ msg.email }}&gt;</span>
                    <span class="msg-date">{{ msg.createdAt | date:'short' }}</span>
                  </div>
                  <p class="msg-text">{{ msg.message }}</p>
                </div>
                @if (!msg.isRead) {
                  <span class="badge badge-cyan">Nouveau</span>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
    `,
  styles: [`
    .dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }
    .page-title {
      font-size: 1.75rem;
      font-weight: 800;
    }
    .page-subtitle {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    .metric-card {
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      position: relative;
    }
    .metric-icon {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }
    .projects-icon { background: rgba(99, 102, 241, 0.15); color: var(--accent-primary); }
    .skills-icon { background: rgba(6, 182, 212, 0.15); color: var(--accent-secondary); }
    .exp-icon { background: rgba(168, 85, 247, 0.15); color: var(--accent-tertiary); }
    .messages-icon { background: rgba(239, 68, 68, 0.15); color: var(--accent-danger); }
    .metric-info {
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .metric-count {
      font-size: 1.5rem;
      font-weight: 800;
    }
    .metric-label {
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .metric-link {
      color: var(--text-muted);
      &:hover { color: var(--accent-primary); }
    }
    .quick-actions {
      padding: 1.5rem;
      h3 { font-size: 1.1rem; margin-bottom: 1rem; }
    }
    .actions-buttons-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .recent-messages {
      padding: 1.5rem;
    }
    .section-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
      h3 { font-size: 1.1rem; }
    }
    .see-all-link {
      font-size: 0.85rem;
      color: var(--accent-primary);
      font-weight: 600;
    }
    .no-messages {
      text-align: center;
      padding: 2rem;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .messages-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .message-row {
      padding: 1rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--glass-border);
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      &.unread {
        border-color: rgba(99, 102, 241, 0.4);
      }
    }
    .msg-avatar {
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: var(--gradient-main);
      color: var(--sur-accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.85rem;
      text-transform: uppercase;
    }
    .msg-details {
      flex: 1;
      min-width: 0;
    }
    .msg-header-info {
      display: flex;
      gap: 0.5rem;
      font-size: 0.85rem;
      align-items: center;
      flex-wrap: wrap;
    }
    .msg-sender { font-weight: 700; }
    .msg-email { color: var(--text-muted); font-size: 0.8rem; }
    .msg-date { margin-left: auto; color: var(--text-muted); font-size: 0.75rem; }
    .msg-text {
      font-size: 0.85rem;
      color: var(--text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 0.25rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminDashboardComponent implements OnInit {
  // null = valeur inconnue (chargement en cours ou échec) : affichée « — » et non « 0 »
  projectsCount: number | null = null;
  skillsCount: number | null = null;
  experiencesCount: number | null = null;
  unreadMessagesCount: number | null = null;
  recentMessages: ContactMessage[] = [];
  messagesError = false;

  constructor(
    private api: ApiService,
    private alertService: AdminAlertService,
    private nonLusService: MessagesNonLusService
  ) {}

  ngOnInit(): void {
    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data) this.projectsCount = res.data.length;
      },
      error: err => this.alertService.erreurHttp(err, 'Impossible de charger les projets.')
    });

    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data) this.skillsCount = res.data.length;
      },
      error: err => this.alertService.erreurHttp(err, 'Impossible de charger les compétences.')
    });

    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data) this.experiencesCount = res.data.length;
      },
      error: err => this.alertService.erreurHttp(err, 'Impossible de charger les expériences.')
    });

    this.api.getMessages().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.unreadMessagesCount = res.data.filter(m => !m.isRead).length;
          this.recentMessages = res.data.slice(0, 5);
          this.nonLusService.definir(this.unreadMessagesCount);
        }
      },
      error: err => {
        this.messagesError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les messages.');
      }
    });
  }
}
