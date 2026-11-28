import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ContactMessage } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

@Component({
  selector: 'app-messages-inbox',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Boîte de <span class="text-gradient">Messages</span></h1>
          <p class="page-subtitle">Consultez les messages reçus depuis le formulaire de contact</p>
        </div>
        <span class="badge badge-cyan">{{ unreadCount }} message(s) non lu(s)</span>
      </div>
    
      <!-- MESSAGES LIST -->
      <div class="messages-container">
        @if (loading) {
          <div class="loading-state">
            <app-icone nom="loader-circle"></app-icone> Chargement des messages...
          </div>
        }
    
        @if (!loading && loadError) {
          <div class="empty-state glass-card">
            <app-icone nom="triangle-alert" class="empty-icon"></app-icone>
            <h3>Messages indisponibles</h3>
            <p>Impossible de charger les messages pour le moment.</p>
            <button type="button" (click)="loadMessages()" class="btn-secondary retry-btn"><app-icone nom="rotate-cw"></app-icone> Réessayer</button>
          </div>
        }
    
        @if (!loading && !loadError && messages.length === 0) {
          <div class="empty-state glass-card">
            <app-icone nom="inbox" class="empty-icon"></app-icone>
            <h3>Aucun message</h3>
            <p>Vous n'avez pas encore reçu de message via le formulaire.</p>
          </div>
        }
    
        @if (!loading && messages.length > 0) {
          <div class="messages-stack">
            @for (msg of messages; track msg.id) {
              <div
                class="message-card glass-card"
                [class.unread-border]="!msg.isRead"
                >
                <div class="message-top">
                  <div class="sender-info">
                    <div class="sender-avatar">{{ msg.name.charAt(0) }}</div>
                    <div>
                      <h4 class="sender-name">{{ msg.name }}</h4>
                      <a [href]="lienEmail(msg)" class="sender-email">{{ msg.email }}</a>
                    </div>
                  </div>
                  <div class="message-meta-actions">
                    <span class="message-timestamp">{{ msg.createdAt | date:'d MMM y, HH:mm' }}</span>
                    <button
                      type="button"
                      (click)="toggleRead(msg)"
                      class="icon-action-btn"
                      [title]="msg.isRead ? 'Marquer comme non lu' : 'Marquer comme lu'"
                      [attr.aria-label]="msg.isRead ? 'Marquer comme non lu' : 'Marquer comme lu'"
                      >
                      <app-icone [nom]="msg.isRead ? 'mail' : 'mail-open'"></app-icone>
                    </button>
                    <button type="button" (click)="deleteMessage(msg.id!)" class="icon-action-btn delete" title="Supprimer définitivement" [attr.aria-label]="'Supprimer définitivement le message de ' + msg.name">
                      <app-icone nom="trash-2"></app-icone>
                    </button>
                  </div>
                </div>
                @if (msg.subject) {
                  <div class="message-subject-line">
                    <span class="subject-label">Sujet:</span>
                    <span class="subject-text">{{ msg.subject }}</span>
                  </div>
                }
                <div class="message-body">
                  <p>{{ msg.message }}</p>
                </div>
                <div class="message-reply-row">
                  <a [href]="lienReponse(msg)" class="btn-secondary reply-btn">
                    <app-icone nom="reply"></app-icone> Répondre par Email
                  </a>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
    `,
  styles: [`
    .manager-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-heading-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .page-title { font-size: 1.75rem; font-weight: 800; }
    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .messages-container { display: flex; flex-direction: column; gap: 1rem; }
    .messages-stack { display: flex; flex-direction: column; gap: 1.25rem; }
    .message-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      transition: all 0.2s ease;
      &.unread-border {
        border-color: rgba(99, 102, 241, 0.5);
        box-shadow: 0 0 15px rgba(99, 102, 241, 0.15);
      }
    }
    .message-top { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem; }
    .sender-info { display: flex; align-items: center; gap: 0.85rem; }
    .sender-avatar {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 50%;
      background: var(--gradient-main);
      color: var(--sur-accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.1rem;
      text-transform: uppercase;
    }
    .sender-name { font-size: 1.05rem; font-weight: 700; }
    .sender-email { font-size: 0.85rem; color: var(--accent-primary); }
    .message-meta-actions { display: flex; align-items: center; gap: 0.75rem; }
    .message-timestamp { font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-mono); }
    .icon-action-btn {
      width: 2rem;
      height: 2rem;
      border-radius: 0.375rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border: 1px solid var(--glass-border);
      background: var(--bg-tertiary);
      color: var(--text-secondary);
      transition: all 0.2s;
      &:hover { color: var(--accent-primary); border-color: var(--accent-primary); }
      &.delete:hover { background: var(--accent-danger); color: var(--sur-accent); border-color: transparent; }
    }
    .message-subject-line {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }
    .subject-label { color: var(--text-muted); font-weight: 600; }
    .subject-text { font-weight: 700; color: var(--text-primary); }
    .message-body {
      background: var(--bg-tertiary);
      border: 1px solid var(--glass-border);
      border-radius: 0.75rem;
      padding: 1.25rem;
      font-size: 0.95rem;
      color: var(--text-secondary);
      line-height: 1.65;
      white-space: pre-line;
    }
    .message-reply-row { display: flex; justify-content: flex-end; }
    .reply-btn { font-size: 0.85rem; padding: 0.5rem 1rem; }
    .loading-state, .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--text-muted);
      .empty-icon { font-size: 3rem; margin-bottom: 1rem; color: var(--text-muted); }
      .retry-btn { margin-top: 1rem; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MessagesInboxComponent implements OnInit {
  messages: ContactMessage[] = [];
  loading = true;
  loadError = false;
  unreadCount = 0;

  constructor(
    private api: ApiService,
    private alertService: AdminAlertService,
    private nonLusService: MessagesNonLusService
  ) {}

  ngOnInit(): void {
    this.loadMessages();
  }

  loadMessages(): void {
    this.loading = true;
    this.loadError = false;
    this.api.getMessages().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.messages = res.data;
          this.majNonLus();
        }
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.loadError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les messages.');
      }
    });
  }

  // Liens mailto : email et sujet encodés (un sujet contenant « & » ou « ? » ne casse plus le lien)
  lienEmail(msg: ContactMessage): string {
    // Le « @ » reste littéral (RFC 6068) : seules la partie locale et le domaine sont encodés
    return 'mailto:' + msg.email.split('@').map(encodeURIComponent).join('@');
  }

  lienReponse(msg: ContactMessage): string {
    const sujet = 'Re: ' + (msg.subject || 'Votre message sur mon Portfolio');
    return this.lienEmail(msg) + '?subject=' + encodeURIComponent(sujet);
  }

  toggleRead(msg: ContactMessage): void {
    if (!msg.id) return;
    this.api.toggleMessageRead(msg.id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          msg.isRead = res.data.isRead;
          this.majNonLus();
        }
      },
      error: (err) => this.alertService.erreurHttp(err, 'Impossible de modifier le statut du message.')
    });
  }

  deleteMessage(id: string): void {
    if (confirm('Supprimer ce message définitivement ?')) {
      this.api.deleteMessage(id).subscribe({
        next: () => {
          this.messages = this.messages.filter(m => m.id !== id);
          this.majNonLus();
          this.alertService.succes('Message supprimé');
        },
        error: (err) => this.alertService.erreurHttp(err, 'La suppression du message a échoué.')
      });
    }
  }

  // Met à jour le compteur local et le badge du menu
  private majNonLus(): void {
    this.unreadCount = this.messages.filter(m => !m.isRead).length;
    this.nonLusService.definir(this.unreadCount);
  }
}
