import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy } from '@angular/core';
import { MOUVEMENT_REDUIT, surveillerMedia } from './preferences';

/** Défilement sur lequel la parallaxe s'étale (même valeur que animation-range en CSS) */
const PLAGE = 800;

/**
 * Parallaxe d'un en-tête (accueil) : les éléments [data-parallaxe] de l'hôte descendent de
 * --parallaxe pixels sur les 800 premiers pixels de défilement, en `translate` seulement
 * (--parallaxe vaut 0 sous 768px). Les navigateurs qui gèrent les animations liées au défilement
 * (animation-timeline: scroll()) le font en CSS et la directive ne fait rien ; pour les autres,
 * elle écoute le défilement (écouteur passif) et applique la position une fois par image, tant que
 * l'en-tête est visible. Rien ne bouge avec des mouvements réduits.
 */
@Directive({
  selector: '[appParallaxe]',
  standalone: false
})
export class ParallaxeDirective implements AfterViewInit, OnDestroy {
  private observateur?: IntersectionObserver;
  private arreterEcoute?: () => void;
  private repliJs = false;
  private reduit = false;
  private visible = true;
  private image = 0;
  private elements: { element: HTMLElement; distance: number }[] = [];

  constructor(private hote: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      const hote = this.hote.nativeElement;
      this.repliJs = !(typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()'));
      if (!this.repliJs) return;

      if ('IntersectionObserver' in window) {
        this.observateur = new IntersectionObserver(([entree]) => {
          this.visible = entree.isIntersecting;
          this.planifier();
        });
        this.observateur.observe(hote);
      }

      this.elements = Array.from(hote.querySelectorAll<HTMLElement>('[data-parallaxe]')).map(element => ({
        element,
        distance: parseFloat(getComputedStyle(element).getPropertyValue('--parallaxe')) || 0
      }));
      window.addEventListener('scroll', this.surDefilement, { passive: true });

      this.arreterEcoute = surveillerMedia(MOUVEMENT_REDUIT, reduit => {
        this.reduit = reduit;
        if (reduit) {
          this.retirer();
        } else {
          this.planifier();
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.observateur?.disconnect();
    this.arreterEcoute?.();
    window.removeEventListener('scroll', this.surDefilement);
    cancelAnimationFrame(this.image);
  }

  private surDefilement = (): void => this.planifier();

  // Une mise à jour par image au plus, seulement pour le repli JavaScript et si l'en-tête est visible
  private planifier(): void {
    if (!this.repliJs || this.reduit || !this.visible || this.image) return;
    this.image = requestAnimationFrame(() => {
      this.image = 0;
      const progression = Math.min(Math.max(window.scrollY / PLAGE, 0), 1);
      for (const { element, distance } of this.elements) {
        element.style.translate = `0 ${(progression * distance).toFixed(1)}px`;
      }
    });
  }

  private retirer(): void {
    cancelAnimationFrame(this.image);
    this.image = 0;
    for (const { element } of this.elements) {
      element.style.removeProperty('translate');
    }
  }
}
