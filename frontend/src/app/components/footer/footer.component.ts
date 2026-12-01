import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';
import { lienWhatsApp } from '../../core/constants/contact';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="pied">
      <div class="container pied-interieur">
        <div class="pied-ligne">
          <p class="pied-identite">
            <span class="pied-nom">{{ profile?.fullName || 'Ibrahima GNINGUE' }}</span>
            <span class="pied-metier">Data analyst et développeur full stack</span>
          </p>

          <nav aria-label="Pied de page">
            <ul class="pied-liens">
              <li><a routerLink="/">Accueil</a></li>
              <li><a routerLink="/projects">Projets</a></li>
              <li><a routerLink="/skills">Compétences</a></li>
              <li><a routerLink="/profile">Parcours</a></li>
              <li><a routerLink="/contact">Contact</a></li>
            </ul>
          </nav>
        </div>

        <div class="pied-ligne pied-ligne-basse">
          <ul class="pied-contacts" aria-label="Me contacter">
            @if (profile?.email) {
              <li>
                <a [href]="'mailto:' + profile?.email"><app-icone nom="mail" [taille]="18"></app-icone>{{ profile?.email }}</a>
              </li>
            }
            @if (profile?.githubUrl) {
              <li>
                <a [href]="profile?.githubUrl" target="_blank" rel="noopener noreferrer" aria-label="GitHub (nouvel onglet)"><app-icone nom="github" [taille]="18"></app-icone>GitHub</a>
              </li>
            }
            @if (profile?.linkedinUrl) {
              <li>
                <a [href]="profile?.linkedinUrl" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (nouvel onglet)"><app-icone nom="linkedin" [taille]="18"></app-icone>LinkedIn</a>
              </li>
            }
            @if (profile?.twitterUrl) {
              <li>
                <a [href]="profile?.twitterUrl" target="_blank" rel="noopener noreferrer" aria-label="X (nouvel onglet)"><app-icone nom="logo-x" [taille]="18"></app-icone>X</a>
              </li>
            }
            <!-- Lien construit depuis le téléphone du profil, numéro de repli sinon (core/constants/contact.ts) -->
            <li>
              <a [href]="lienWhatsApp" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp (nouvel onglet)"><app-icone nom="whatsapp" [taille]="18"></app-icone>WhatsApp</a>
            </li>
          </ul>

          <p class="pied-mentions">&copy; {{ currentYear }} {{ profile?.fullName || 'Ibrahima GNINGUE' }}</p>
        </div>

        @if (erreurProfil) {
          <p class="pied-hors-ligne" role="status">
            <app-icone nom="wifi-off" [taille]="18"></app-icone> Liens de profil indisponibles pour le moment.
          </p>
        }
      </div>
    </footer>
  `,
  styles: [`
    .pied {
      margin-top: var(--space-24);
      background: var(--surface);
      border-top: 1px solid var(--ligne);

      @media (max-width: 639px) {
        margin-top: var(--space-16);
      }
    }
    .pied-interieur {
      display: grid;
      gap: var(--space-6);
      padding-block: var(--space-8);
    }
    .pied-ligne {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4) var(--space-8);
    }
    .pied-ligne-basse {
      padding-top: var(--space-6);
      border-top: 1px solid var(--ligne);
    }
    .pied-identite {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: var(--space-1) var(--space-3);
    }
    .pied-nom {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: 17px;
      letter-spacing: -0.01em;
      color: var(--encre);
    }
    .pied-metier {
      font-size: 15px;
      color: var(--encre-2);
    }
    .pied-liens,
    .pied-contacts {
      display: flex;
      flex-wrap: wrap;
      list-style: none;
    }
    .pied-liens {
      gap: var(--space-1) var(--space-4);

      a {
        font-size: 15px;
        color: var(--encre-2);

        &:hover {
          color: var(--accent);
        }
      }
    }
    .pied-contacts {
      gap: var(--space-2) var(--space-6);

      a {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        font-size: 15px;
        color: var(--accent);

        &:hover {
          color: var(--accent-fort);
          text-decoration: underline;
          text-underline-offset: 3px;
        }
      }
    }
    .pied-mentions {
      font-size: 14px;
      line-height: 22px;
      color: var(--encre-3);
    }
    .pied-hors-ligne {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: 14px;
      line-height: 22px;
      /* Neutre, comme le bandeau hors ligne : l'ocre reste réservé aux graphiques et aux chiffres clés */
      color: var(--encre-2);
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class FooterComponent implements OnInit {
  profile: Profile | null = null;
  erreurProfil = false;
  currentYear = new Date().getFullYear();

  constructor(private api: ApiService) {}

  get lienWhatsApp(): string {
    return lienWhatsApp(this.profile?.phone);
  }

  ngOnInit(): void {
    this.api.getPublicProfile().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.profile = res.data;
        }
      },
      error: () => this.erreurProfil = true
    });
  }
}
