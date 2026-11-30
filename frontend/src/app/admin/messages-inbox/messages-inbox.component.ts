import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ContactMessage } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

// Liste et lecture côte à côte à partir de 1024px ; en dessous, l'une ou l'autre
const LARGEUR_DEUX_COLONNES = '(min-width: 1024px)';

@Component({
  selector: 'app-messages-inbox',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Messages</h1>
        <p>Messages reçus par le formulaire de contact du site.</p>
      </div>
      @if (!loading && !loadError) {
        <span class="meta">{{ unreadCount }} non lu{{ unreadCount > 1 ? 's' : '' }} sur {{ messages.length }}</span>
      }
    </header>

    @if (loading) {
      <div class="etat-chargement">
        <app-icone nom="loader-circle" [taille]="18"></app-icone>Chargement des messages
      </div>
    }

    @if (!loading && loadError) {
      <div class="etat-vide">
        <p class="texte-fort">Messages indisponibles</p>
        <p>Impossible de charger les messages pour le moment.</p>
        <button type="button" (click)="loadMessages()" class="bouton">
          <app-icone nom="rotate-cw" [taille]="18"></app-icone>Réessayer
        </button>
      </div>
    }

    @if (!loading && !loadError && messages.length === 0) {
      <div class="etat-vide">
        <p class="texte-fort">Aucun message</p>
        <p>Vous n'avez pas encore reçu de message par le formulaire de contact.</p>
      </div>
    }

    @if (!loading && messages.length > 0) {
      <!-- Sous 1024px, la vue « lecture » ne remplace la liste que si l'utilisateur a ouvert le message -->
      <div class="boite" [class.lecture-ouverte]="selection && lectureDemandee">
        <ul class="admin-cadre liste" aria-label="Messages reçus">
          @for (msg of messages; track msg.id) {
            <li>
              <!-- Nom accessible : nom, sujet et statut ; la date et l'extrait restent visuels -->
              <button
                type="button"
                class="element"
                [id]="'message-' + msg.id"
                [class.non-lu]="!msg.isRead"
                [attr.aria-current]="selection?.id === msg.id ? 'true' : null"
                (click)="ouvrir(msg)"
              >
                <span class="element-tete">
                  <span class="element-nom">{{ msg.name }}</span>
                  <time class="meta" [attr.datetime]="msg.createdAt" aria-hidden="true">{{ msg.createdAt | date:'dd/MM/yyyy' }}</time>
                </span>
                <span class="element-sujet">{{ msg.subject || 'Sans objet' }}</span>
                <span class="element-extrait" aria-hidden="true">{{ msg.message }}</span>
                @if (!msg.isRead) {
                  <span class="etiquette etiquette-accent">Non lu</span>
                }
              </button>
            </li>
          }
        </ul>

        <section class="admin-cadre lecture" aria-labelledby="lecture-titre">
          @if (selection; as msg) {
            <button type="button" class="bouton bouton-lien retour" (click)="fermerLecture()">
              <app-icone nom="arrow-left" [taille]="18"></app-icone>Retour aux messages
            </button>
            <h2 class="titre-3" id="lecture-titre" tabindex="-1">{{ msg.subject || 'Sans objet' }}</h2>
            <dl class="infos">
              <div>
                <dt class="libelle">De</dt>
                <dd>{{ msg.name }}, <a [href]="lienEmail(msg)">{{ msg.email }}</a></dd>
              </div>
              <div>
                <dt class="libelle">Reçu le</dt>
                <dd class="meta"><time [attr.datetime]="msg.createdAt">{{ msg.createdAt | date:"dd/MM/yyyy 'à' HH:mm" }}</time></dd>
              </div>
              <div>
                <dt class="libelle">Statut</dt>
                <dd>{{ msg.isRead ? 'Lu' : 'Non lu' }}</dd>
              </div>
            </dl>
            <p class="texte-message">{{ msg.message }}</p>
            <div class="actions">
              <a [href]="lienReponse(msg)" class="bouton bouton-principal">
                <app-icone nom="reply" [taille]="18"></app-icone>Répondre par e-mail
              </a>
              <button type="button" (click)="toggleRead(msg)" class="bouton">
                <app-icone [nom]="msg.isRead ? 'mail' : 'mail-open'" [taille]="18"></app-icone>
                {{ msg.isRead ? 'Marquer comme non lu' : 'Marquer comme lu' }}
              </button>
              <button type="button" (click)="deleteMessage(msg.id!)" class="bouton admin-bouton-danger" [attr.aria-label]="'Supprimer définitivement le message de ' + msg.name">
                <app-icone nom="trash-2" [taille]="18"></app-icone>Supprimer
              </button>
            </div>
          } @else {
            <h2 id="lecture-titre" class="visuellement-masque">Lecture</h2>
            <p class="lecture-vide">Sélectionnez un message dans la liste pour le lire.</p>
          }
        </section>
      </div>
    }
    `,
  styles: [`
    .boite {
      display: grid;
      grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
      align-items: start;
      gap: var(--space-6);
    }
    .liste { list-style: none; overflow: hidden; }
    .liste li + li { border-top: 1px solid var(--ligne); }
    .element {
      display: grid;
      justify-items: start;
      gap: var(--space-1);
      width: 100%;
      padding: var(--space-3) var(--space-4);
      font: inherit;
      text-align: left;
      color: var(--encre-2);
      background: transparent;
      border: 0;
      cursor: pointer;
      &:hover { background: var(--creux); }
      &:focus-visible { outline-offset: -2px; }
      &[aria-current="true"] { background: var(--accent-doux); }
      &[aria-current="true"] .element-nom { color: var(--accent); }
    }
    .element-tete {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      width: 100%;
    }
    .element-nom { color: var(--encre); overflow-wrap: anywhere; }
    .non-lu .element-nom, .non-lu .element-sujet { font-weight: 600; color: var(--encre); }
    .element-sujet, .element-extrait {
      display: block;
      width: 100%;
      overflow: hidden;
      font-size: 14px;
      line-height: 20px;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .element-extrait { color: var(--encre-3); }
    .lecture {
      display: grid;
      gap: var(--space-6);
      padding: var(--space-6) var(--space-8);
      h2:focus { outline: none; }
    }
    .retour { display: none; justify-self: start; padding-left: 0; }
    .infos {
      display: grid;
      gap: var(--space-3);
      padding-bottom: var(--space-6);
      border-bottom: 1px solid var(--ligne);
      div { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: var(--space-3); }
      dt { padding-top: 3px; }
      dd { color: var(--encre); overflow-wrap: anywhere; }
    }
    .texte-message {
      max-width: var(--largeur-texte);
      color: var(--encre-2);
      white-space: pre-line;
      overflow-wrap: anywhere;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3);
      padding-top: var(--space-6);
      border-top: 1px solid var(--ligne);
    }
    .lecture-vide { padding-block: var(--space-12); color: var(--encre-3); text-align: center; }
    @media (max-width: 1023px) {
      .boite { grid-template-columns: minmax(0, 1fr); }
      .lecture { display: none; }
      .lecture-ouverte {
        .liste { display: none; }
        .lecture { display: grid; }
      }
      .retour { display: inline-flex; }
    }
    @media (max-width: 639px) {
      .lecture { padding: var(--space-4); }
      .infos div { grid-template-columns: minmax(0, 1fr); gap: var(--space-1); }
      .actions .bouton { flex: 1 1 100%; }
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
  // Message affiché dans le panneau de lecture
  selection: ContactMessage | null = null;
  // Vrai quand l'utilisateur a ouvert lui-même le message (et non la sélection automatique
  // du grand écran) : sous 1024px, seule cette ouverture masque la liste
  lectureDemandee = false;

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
          // Sur grand écran, le premier message est ouvert d'emblée (la liste reste visible)
          const encorePresent = this.messages.find(m => m.id === this.selection?.id);
          this.selection = encorePresent ?? (this.deuxColonnes() ? this.messages[0] ?? null : null);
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

  // Ouvrir un message ne change pas son statut : « Marquer comme lu » reste une action explicite
  ouvrir(msg: ContactMessage): void {
    this.selection = msg;
    this.lectureDemandee = true;
    // Sous 1024px, la liste laisse place à la lecture : le focus suit sur le titre du message
    if (!this.deuxColonnes()) {
      setTimeout(() => document.getElementById('lecture-titre')?.focus());
    }
  }

  fermerLecture(): void {
    const id = this.selection?.id;
    this.selection = null;
    this.lectureDemandee = false;
    setTimeout(() => document.getElementById('message-' + id)?.focus());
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
          const index = this.messages.findIndex(m => m.id === id);
          this.messages = this.messages.filter(m => m.id !== id);
          const suivant = this.messages[index] ?? this.messages[index - 1] ?? null;
          if (this.selection?.id === id) {
            // Grand écran : le message suivant s'affiche ; sinon retour à la liste
            this.selection = this.deuxColonnes() ? suivant : null;
            this.lectureDemandee = false;
          }
          this.majNonLus();
          this.alertService.succes('Message supprimé');
          // Le bouton « Supprimer » a disparu : focus sur le message suivant, ou sur le titre
          setTimeout(() => this.focaliserApresSuppression(suivant));
        },
        error: (err) => this.alertService.erreurHttp(err, 'La suppression du message a échoué.')
      });
    }
  }

  private focaliserApresSuppression(suivant: ContactMessage | null): void {
    const bouton = suivant ? document.getElementById('message-' + suivant.id) : null;
    if (bouton) {
      bouton.focus();
      return;
    }
    const titre = document.querySelector<HTMLElement>('#contenu h1');
    if (titre) {
      titre.tabIndex = -1;
      titre.focus();
    }
  }

  private deuxColonnes(): boolean {
    return typeof window.matchMedia === 'function' && window.matchMedia(LARGEUR_DEUX_COLONNES).matches;
  }

  // Met à jour le compteur local et le badge du menu
  private majNonLus(): void {
    this.unreadCount = this.messages.filter(m => !m.isRead).length;
    this.nonLusService.definir(this.unreadCount);
  }
}
