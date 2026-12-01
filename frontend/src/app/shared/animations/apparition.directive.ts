import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { MOUVEMENT_REDUIT, surveillerMedia } from './preferences';

/**
 * Révélation au défilement (site public seulement).
 *
 * - `appApparition` : l'élément apparaît quand il entre dans l'écran.
 * - `appApparition="enfants"` : chacun de ses enfants directs apparaît quand il entre dans l'écran ;
 *   ceux qui entrent ensemble se suivent en cascade (--i = rang dans le lot). Les enfants ajoutés
 *   plus tard (données arrivées après coup, « Voir plus ») sont pris en charge à leur tour.
 *
 * La directive pose seulement des classes : `apparition-cible` (état caché) puis `apparu`
 * (animation), décrites dans styles.scss. L'état caché n'existe que si <html> porte la classe « js »
 * (posée par index.html) et que les mouvements ne sont pas réduits : sinon le contenu reste visible.
 * Chaque élément n'est observé que jusqu'à son apparition. Si les mouvements deviennent réduits
 * pendant la visite, tout est révélé aussitôt.
 */
@Directive({
  selector: '[appApparition]',
  standalone: false
})
export class ApparitionDirective implements AfterViewInit, OnDestroy {
  @Input() appApparition: '' | 'enfants' = '';

  private observateur?: IntersectionObserver;
  private mutations?: MutationObserver;
  private arreterEcoute?: () => void;
  // Vrai sans IntersectionObserver ou avec des mouvements réduits : les cibles sont révélées d'emblée
  private immediat = false;

  constructor(private hote: ElementRef<HTMLElement>, private zone: NgZone) {}

  // Après le rendu de la vue : les enfants créés par @for existent déjà. Tout se passe avant
  // l'affichage, il n'y a donc pas d'éclair entre l'état visible et l'état caché.
  ngAfterViewInit(): void {
    // Hors de la zone Angular : les rappels des observateurs ne déclenchent aucune détection de changements
    this.zone.runOutsideAngular(() => {
      this.arreterEcoute = surveillerMedia(MOUVEMENT_REDUIT, reduit => {
        if (reduit) this.toutReveler();
      });

      if (!this.immediat) {
        if ('IntersectionObserver' in window) {
          // Révélé quand le haut de l'élément dépasse le bas de l'écran de 40px
          this.observateur = new IntersectionObserver(entrees => this.surIntersection(entrees), { rootMargin: '0px 0px -40px 0px' });
        } else {
          this.immediat = true;
        }
      }

      this.cibles().forEach(cible => this.preparer(cible));

      if (this.appApparition === 'enfants') {
        // MutationObserver : rappel en microtâche, donc avant l'affichage des nouveaux enfants
        this.mutations = new MutationObserver(() => this.cibles().forEach(cible => this.preparer(cible)));
        this.mutations.observe(this.hote.nativeElement, { childList: true });
      }
    });
  }

  ngOnDestroy(): void {
    this.observateur?.disconnect();
    this.mutations?.disconnect();
    this.arreterEcoute?.();
  }

  private cibles(): HTMLElement[] {
    const hote = this.hote.nativeElement;
    return this.appApparition === 'enfants' ? Array.from(hote.children) as HTMLElement[] : [hote];
  }

  private preparer(cible: HTMLElement): void {
    if (cible.classList.contains('apparition-cible')) return;
    cible.classList.add('apparition-cible');
    if (this.immediat || !this.observateur) {
      cible.classList.add('apparu');
    } else {
      this.observateur.observe(cible);
    }
  }

  private surIntersection(entrees: IntersectionObserverEntry[]): void {
    const visibles = entrees
      .filter(entree => entree.isIntersecting)
      .map(entree => entree.target as HTMLElement)
      // Ordre du document : la cascade suit l'ordre de lecture
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

    visibles.forEach((cible, rang) => {
      cible.style.setProperty('--i', String(Math.min(rang, 8)));
      cible.classList.add('apparu');
      this.observateur?.unobserve(cible);
    });
  }

  private toutReveler(): void {
    this.immediat = true;
    this.observateur?.disconnect();
    this.observateur = undefined;
    this.cibles().forEach(cible => cible.classList.add('apparition-cible', 'apparu'));
  }
}
