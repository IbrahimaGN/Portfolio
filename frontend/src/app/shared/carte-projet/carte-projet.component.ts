import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Project, lienDemo } from '../../core/models/portfolio.models';
import { ImageResponsive, TAILLES_CARTE, imageResponsive } from '../../core/utils/images';

/**
 * Carte d'un projet (composant CarteProjet de la charte), sur l'accueil et la page Projets.
 * Ordre fixe : visuel 16:10, titre, deux lignes de description, fiche mono (Domaine, Stack), liens.
 * Sans capture, le visuel reste un aplat « creux » portant le premier outil (la catégorie à défaut).
 */
@Component({
  selector: 'app-carte-projet',
  template: `
    <!-- carte-vivante et appInclinaison : bordure en dégradé, lueur et inclinaison au survol (site public) -->
    <article class="carte-projet carte-vivante" appInclinaison [attr.aria-labelledby]="idTitre">
      <div class="visuel">
        @if (projet.coverImage) {
          <!-- Carte prioritaire (première rangée visible) : chargée tout de suite, sinon à l'approche ;
               priorité réseau haute pour la seule image candidate au LCP -->
          <img
            [attr.loading]="prioritaire ? 'eager' : 'lazy'"
            [attr.fetchpriority]="prioriteHaute ? 'high' : null"
            [attr.sizes]="image.srcset ? tailles : null"
            [attr.srcset]="image.srcset"
            [src]="image.src"
            [alt]="'Capture du projet ' + projet.title"
            width="640" height="400">
        } @else {
          <span class="meta">{{ etiquettes[0] || projet.category }}</span>
        }
        @if (signalerEnAvant && projet.featured) {
          <span class="etiquette en-avant">En avant</span>
        }
      </div>

      @if (niveauTitre === 2) {
        <h2 class="titre-3" [id]="idTitre">{{ projet.title }}</h2>
      } @else {
        <h3 class="titre-3" [id]="idTitre">{{ projet.title }}</h3>
      }
      <p class="resume">{{ projet.summary }}</p>

      <dl class="fiche">
        <dt class="libelle">Domaine</dt>
        <dd>{{ projet.category }}</dd>
        @if (etiquettes.length) {
          <dt class="libelle">Stack</dt>
          <dd>{{ stack }}</dd>
        }
      </dl>

      <div class="liens">
        @if (avecDetail) {
          <button type="button" class="bouton bouton-lien" (click)="ouvrir.emit($any($event.currentTarget))"
            [attr.aria-label]="'Voir le détail du projet ' + projet.title">Voir le détail</button>
        }
        @if (demo) {
          <a class="bouton bouton-lien" [href]="demo" target="_blank" rel="noopener noreferrer"
            [attr.aria-label]="'Démo du projet ' + projet.title + ' (nouvel onglet)'">
            <app-icone nom="external-link" [taille]="16"></app-icone>Démo
          </a>
        }
        @if (projet.githubUrl) {
          <a class="bouton bouton-lien" [href]="projet.githubUrl" target="_blank" rel="noopener noreferrer"
            [attr.aria-label]="'Code du projet ' + projet.title + ' sur GitHub (nouvel onglet)'">
            <app-icone nom="github" [taille]="16"></app-icone>Code
          </a>
        }
        <!-- Aucune autre action possible : la carte mène au moins à la page Projets -->
        @if (lienVersProjets && !avecDetail && !demo && !projet.githubUrl) {
          <a class="bouton bouton-lien" routerLink="/projects" [attr.aria-label]="'Voir le projet ' + projet.title + ' dans la page Projets'">Voir le projet</a>
        }
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .carte-projet {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      height: 100%;
      padding: var(--space-6);
      background: var(--surface);
      border: 1px solid var(--ligne);
      border-radius: var(--radius-lg);
      box-shadow: var(--ombre-1);
    }
    .visuel {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      padding: var(--space-4);
      text-align: center;
      background: var(--creux);
      border: 1px solid var(--ligne);
      border-radius: var(--radius-md);
    }
    .visuel img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: scale var(--duree-lente) var(--courbe-sortie);
    }
    /* Zoom doux de la capture au survol de la carte */
    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
      .carte-projet:hover .visuel img { scale: 1.06; }
    }
    .en-avant {
      position: absolute;
      top: var(--space-2);
      left: var(--space-2);
    }
    .resume {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
      font-size: 15px;
      line-height: 24px;
      color: var(--encre-2);
    }
    .fiche {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--space-1) var(--space-4);
      padding-top: var(--space-4);
      border-top: 1px solid var(--ligne);
    }
    .fiche dt { line-height: 20px; }
    .fiche dd {
      font-family: var(--font-mono);
      font-size: 14px;
      line-height: 20px;
      color: var(--encre);
    }
    .liens {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-2);
      margin-top: auto;
      margin-left: calc(-1 * var(--space-2));
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class CarteProjetComponent {
  @Input({ required: true }) projet!: Project;
  /** Affiche le bouton « Voir le détail » (page Projets) */
  @Input() avecDetail = false;
  /** Affiche l'étiquette « En avant » des projets mis en avant (inutile sur l'accueil, où ils le sont tous) */
  @Input() signalerEnAvant = false;
  /** Niveau du titre de la carte, selon la hiérarchie de la page (2 ou 3) */
  @Input() niveauTitre: 2 | 3 = 3;
  /** Sans démo, code ni détail, affiche « Voir le projet » vers la page Projets (accueil) */
  @Input() lienVersProjets = false;
  /** Carte de la première rangée visible : image en loading="eager" plutôt que "lazy" */
  @Input() prioritaire = false;
  /** Image candidate au LCP (première carte) : fetchpriority="high" */
  @Input() prioriteHaute = false;
  /** Émis avec le bouton d'origine, pour lui rendre le focus à la fermeture de la modale */
  @Output() ouvrir = new EventEmitter<HTMLElement>();

  /** Largeur affichée du visuel selon la grille, pour que le navigateur choisisse la variante */
  readonly tailles = TAILLES_CARTE;

  // Variantes de l'image recalculées seulement quand l'adresse change (getter appelé à chaque détection)
  private imageCalculee: { url?: string; image: ImageResponsive } | null = null;

  get image(): ImageResponsive {
    const url = this.projet.coverImage;
    if (!this.imageCalculee || this.imageCalculee.url !== url) {
      this.imageCalculee = { url, image: imageResponsive(url) };
    }
    return this.imageCalculee.image;
  }

  /** Lien de démo distinct du code, sinon null (pas de bouton « Démo » en doublon) */
  get demo(): string | null {
    return lienDemo(this.projet);
  }

  get idTitre(): string {
    return 'projet-' + (this.projet.id ?? this.projet.slug);
  }

  // Technologies du projet ; tolère une réponse (ou un cache) sans le champ
  get etiquettes(): string[] {
    return this.projet.tags ?? [];
  }

  // Quatre premières technologies, puis « +N »
  get stack(): string {
    const tags = this.etiquettes;
    const reste = tags.length - 4;
    return tags.slice(0, 4).join(' · ') + (reste > 0 ? ` +${reste}` : '');
  }
}
