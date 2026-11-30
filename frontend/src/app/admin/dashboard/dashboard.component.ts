import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ContactMessage } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Tableau de bord</h1>
        <p>Contenu publié sur le site et derniers messages reçus.</p>
      </div>
    </header>

    <!-- « — » tant que la valeur est inconnue (chargement en cours ou échec), jamais un faux zéro -->
    <section aria-labelledby="indicateurs-titre">
      <h2 id="indicateurs-titre" class="visuellement-masque">Indicateurs</h2>
      <ul class="indicateurs">
        <li class="carte indicateur">
          <span class="libelle">Projets</span>
          <span class="chiffre">{{ projectsCount ?? '—' }}</span>
          <a routerLink="/admin/projects">Gérer les projets</a>
        </li>
        <li class="carte indicateur">
          <span class="libelle">Compétences</span>
          <span class="chiffre">{{ skillsCount ?? '—' }}</span>
          <a routerLink="/admin/skills">Gérer les compétences</a>
        </li>
        <li class="carte indicateur">
          <span class="libelle">Parcours</span>
          <span class="chiffre">{{ experiencesCount ?? '—' }}</span>
          <a routerLink="/admin/experiences">Gérer le parcours</a>
        </li>
        <li class="carte indicateur">
          <span class="libelle">Messages non lus</span>
          <span class="chiffre" [class.chiffre-cle]="(unreadMessagesCount ?? 0) > 0">{{ unreadMessagesCount ?? '—' }}</span>
          <a routerLink="/admin/messages">Lire les messages</a>
        </li>
      </ul>
    </section>

    <section class="carte derniers" aria-labelledby="derniers-titre">
      <div class="derniers-entete">
        <h2 class="titre-3" id="derniers-titre">Derniers messages</h2>
        <a routerLink="/admin/messages" class="bouton bouton-lien">Voir tous les messages</a>
      </div>

      @if (messagesError) {
        <p class="derniers-etat">
          <app-icone nom="triangle-alert" [taille]="18"></app-icone>
          Impossible de charger les messages pour le moment.
        </p>
      } @else if (unreadMessagesCount === null) {
        <p class="derniers-etat">
          <app-icone nom="loader-circle" [taille]="18"></app-icone>
          Chargement des messages
        </p>
      } @else if (recentMessages.length === 0) {
        <p class="derniers-etat">Aucun message reçu pour le moment.</p>
      } @else {
        <ul class="admin-liste">
          @for (msg of recentMessages; track msg.id) {
            <li class="message">
              <div class="message-tete">
                <span class="texte-fort">{{ msg.name }}</span>
                @if (!msg.isRead) {
                  <span class="etiquette etiquette-accent">Non lu</span>
                }
                <time class="meta message-date" [attr.datetime]="msg.createdAt">{{ msg.createdAt | date:'dd/MM/yyyy HH:mm' }}</time>
              </div>
              <p class="meta">{{ msg.email }}</p>
              <p class="message-extrait">
                @if (msg.subject) {
                  <span class="texte-fort">{{ msg.subject }}</span> ·
                }
                {{ msg.message }}
              </p>
            </li>
          }
        </ul>
      }
    </section>
    `,
  styles: [`
    .indicateurs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-4);
      list-style: none;
      @media (max-width: 1279px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .indicateur {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-4) var(--space-6);
      @media (max-width: 639px) { padding: var(--space-4); }
      a { justify-self: start; font-size: 14px; line-height: 22px; text-decoration: underline; text-underline-offset: 3px; }
    }
    /* Chiffre clé : seul usage de l'ocre sur cet écran */
    .chiffre-cle { color: var(--ocre); }
    .derniers {
      margin-top: var(--space-8);
      padding: 0;
    }
    .derniers-entete {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2) var(--space-4);
      padding: var(--space-4) var(--space-6);
      border-bottom: 1px solid var(--ligne);
    }
    .derniers-etat {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-8) var(--space-6);
      color: var(--encre-2);
    }
    .message {
      display: grid;
      gap: var(--space-1);
      padding: var(--space-4) var(--space-6);
      & + & { border-top: 1px solid var(--ligne); }
    }
    .message-tete {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2) var(--space-3);
    }
    .message-date { margin-left: auto; }
    .message-extrait {
      overflow: hidden;
      font-size: 15px;
      line-height: 22px;
      color: var(--encre-2);
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    @media (max-width: 639px) {
      .derniers-entete, .message { padding-inline: var(--space-4); }
      .message-date { margin-left: 0; width: 100%; }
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
        if (!res.success) {
          // Réponse en échec : l'état « Chargement » ne doit pas rester affiché
          this.messagesError = true;
          this.alertService.erreur(res.message || 'Impossible de charger les messages.');
          return;
        }
        // Succès sans données : aucun message
        const messages = res.data ?? [];
        this.unreadMessagesCount = messages.filter(m => !m.isRead).length;
        this.recentMessages = messages.slice(0, 5);
        this.nonLusService.definir(this.unreadMessagesCount);
      },
      error: err => {
        this.messagesError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les messages.');
      }
    });
  }
}
