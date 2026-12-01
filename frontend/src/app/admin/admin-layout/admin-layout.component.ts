import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ThemeService } from '../../services/theme.service';
import { AdminAlertService } from '../shared/admin-alert.service';
import { MessagesNonLusService } from '../shared/messages-non-lus.service';

interface LienAdmin {
  chemin: string;
  libelle: string;
}

@Component({
  selector: 'app-admin-layout',
  template: `
    <div class="admin">
      <!-- Barre latérale fixe sur ordinateur ; barre du haut et menu repliable sous 768px -->
      <header class="barre">
        <div class="barre-haut">
          <a routerLink="/admin/dashboard" class="marque" (click)="surClicLien('/admin/dashboard')">Administration</a>
          <div class="barre-boutons">
            <button
              type="button"
              class="admin-bouton-barre"
              (click)="toggleTheme()"
              aria-label="Thème sombre"
              [attr.aria-pressed]="isDark"
            >
              <app-icone [nom]="isDark ? 'sun' : 'moon'"></app-icone>
            </button>
            <button
              #boutonMenu
              type="button"
              class="admin-bouton-barre bouton-menu"
              aria-controls="menu-admin"
              [attr.aria-expanded]="menuOuvert"
              (click)="menuOuvert = !menuOuvert"
            >
              <app-icone [nom]="menuOuvert ? 'x' : 'menu'"></app-icone>
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div id="menu-admin" class="menu" [class.ouvert]="menuOuvert">
          <nav aria-label="Administration">
            <ul class="liens">
              @for (lien of liens; track lien.chemin) {
                <li>
                  <!-- Pas de fermeture au clic : NavigationEnd ferme le menu et place le focus sur le contenu -->
                  <a [routerLink]="lien.chemin" routerLinkActive ariaCurrentWhenActive="page" class="admin-menu-lien" (click)="surClicLien(lien.chemin)">
                    <span>{{ lien.libelle }}</span>
                    @if (lien.chemin === '/admin/messages' && unreadCount > 0) {
                      <span class="admin-compteur">{{ unreadCount }}<span class="visuellement-masque"> non lu{{ unreadCount > 1 ? 's' : '' }}</span></span>
                    }
                  </a>
                </li>
              }
            </ul>
          </nav>

          <div class="menu-pied">
            <a routerLink="/" class="admin-menu-lien">
              <app-icone nom="globe" [taille]="18"></app-icone>
              <span>Voir le site public</span>
            </a>
            <button type="button" (click)="logout()" class="admin-menu-lien">
              <app-icone nom="log-out" [taille]="18"></app-icone>
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Contenu principal de l'administration (le <main> d'AppComponent n'est posé que hors admin) -->
      <main id="contenu" class="contenu" tabindex="-1">
        <router-outlet></router-outlet>
      </main>
    </div>

    <!-- Hors de la grille : la notification est fixe et ne doit pas créer de rangée -->
    <app-admin-alert></app-admin-alert>
    `,
  styles: [`
    .admin {
      display: grid;
      grid-template-columns: 240px minmax(0, 1fr);
      /* Rangées à la hauteur du contenu : sur mobile, la place libre ne s'insère pas sous la barre */
      align-content: start;
      min-height: 100vh;
    }
    .barre {
      position: sticky;
      top: 0;
      align-self: start;
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
      overflow-y: auto;
      background: var(--surface);
      border-right: 1px solid var(--ligne);
    }
    .barre-haut {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      min-height: 64px;
      padding: var(--space-3) var(--space-3) var(--space-3) var(--space-6);
      border-bottom: 1px solid var(--ligne);
    }
    .marque {
      font: 600 17px/24px var(--font-display);
      letter-spacing: -0.01em;
      color: var(--encre);
      &:hover { color: var(--encre); }
    }
    .barre-boutons { display: flex; gap: var(--space-2); }
    .bouton-menu { display: none; }
    .menu {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--space-6);
      padding: var(--space-4) var(--space-3);
    }
    .liens {
      display: grid;
      gap: var(--space-1);
      list-style: none;
    }
    .menu-pied {
      display: grid;
      gap: var(--space-1);
      margin-top: auto;
      padding-top: var(--space-4);
      border-top: 1px solid var(--ligne);
    }
    .contenu {
      min-width: 0;
      width: 100%;
      max-width: calc(var(--largeur-page) + 2 * var(--space-8));
      padding: var(--space-8) var(--space-8) var(--space-16);
    }
    @media (max-width: 1023px) {
      .contenu { padding-inline: var(--space-6); }
    }
    @media (max-width: 767px) {
      .admin { grid-template-columns: minmax(0, 1fr); }
      .barre {
        z-index: 900;
        height: auto;
        overflow: visible;
        border-right: 0;
        border-bottom: 1px solid var(--ligne);
      }
      .barre-haut { padding: var(--space-3) var(--space-4); border-bottom: 0; }
      .bouton-menu {
        display: inline-flex;
        padding-inline: var(--space-3);
        color: var(--encre);
        border-color: var(--bord);
      }
      .menu {
        display: none;
        position: absolute;
        top: calc(100% + 1px);
        left: 0;
        right: 0;
        max-height: calc(100dvh - 64px);
        overflow-y: auto;
        padding: var(--space-3) var(--space-4) var(--space-4);
        background: var(--surface);
        border-bottom: 1px solid var(--ligne);
        box-shadow: var(--ombre-flottant);
        &.ouvert { display: flex; animation: apparition var(--duree-courte) var(--courbe-sortie); }
      }
      .contenu { padding: var(--space-6) var(--space-4) var(--space-12); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  readonly liens: LienAdmin[] = [
    { chemin: '/admin/dashboard', libelle: 'Tableau de bord' },
    { chemin: '/admin/projects', libelle: 'Projets' },
    { chemin: '/admin/skills', libelle: 'Compétences' },
    { chemin: '/admin/experiences', libelle: 'Parcours' },
    { chemin: '/admin/profile', libelle: 'Profil' },
    { chemin: '/admin/messages', libelle: 'Messages' },
    { chemin: '/admin/password', libelle: 'Mot de passe' }
  ];

  unreadCount = 0;
  isDark = true;
  menuOuvert = false;

  @ViewChild('boutonMenu') private boutonMenu?: ElementRef<HTMLButtonElement>;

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
    // Toute navigation referme le menu mobile ; le lien cliqué disparaît avec lui,
    // le focus passe donc au contenu plutôt que de retomber sur <body>.
    // Les liens ne ferment pas le menu eux-mêmes : sinon il serait déjà fermé ici.
    this.abonnements.add(this.router.events.subscribe(evenement => {
      if (evenement instanceof NavigationEnd && this.menuOuvert) {
        this.fermerMenuVersContenu();
      }
    }));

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

  // Lien vers la page déjà affichée : le routeur ignore cette navigation (onSameUrlNavigation
  // par défaut), aucun NavigationEnd n'arrive ; le menu est donc refermé ici
  surClicLien(chemin: string): void {
    if (this.menuOuvert && this.router.url.split(/[?#]/)[0] === chemin) {
      this.fermerMenuVersContenu();
    }
  }

  private fermerMenuVersContenu(): void {
    this.menuOuvert = false;
    document.getElementById('contenu')?.focus({ preventScroll: true });
  }

  // Échap referme le menu ouvert et rend le focus au bouton « Menu »
  @HostListener('document:keydown.escape')
  fermerSurEchap(): void {
    if (this.menuOuvert) {
      this.menuOuvert = false;
      this.boutonMenu?.nativeElement.focus();
    }
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  logout(): void {
    this.menuOuvert = false;
    this.authService.logout();
    this.router.navigate(['/admin/login']);
  }
}
