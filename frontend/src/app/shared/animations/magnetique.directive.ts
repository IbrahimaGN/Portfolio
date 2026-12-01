import { Directive, ElementRef, NgZone, OnDestroy, OnInit } from '@angular/core';
import { POINTEUR_PRECIS, surveillerMedia } from './preferences';

/** Attraction : part de l'écart au centre suivie par le bouton, et déplacement maximal en pixels */
const FORCE = 0.3;
const ECART_MAX = 8;

/**
 * Effet magnétique léger d'un bouton principal (site public seulement) : le bouton se déplace
 * de quelques pixels vers le pointeur. Mêmes conditions que l'inclinaison (souris, mouvements
 * non réduits). La directive pose --magnetique-x et --magnetique-y, lues par `translate` dans .bouton.
 */
@Directive({
  selector: '[appMagnetique]',
  standalone: false
})
export class MagnetiqueDirective implements OnInit, OnDestroy {
  private arreterEcoute?: () => void;
  private branchee = false;
  private cadre?: DOMRect;
  private image = 0;
  private dx = 0;
  private dy = 0;

  constructor(private hote: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      this.arreterEcoute = surveillerMedia(POINTEUR_PRECIS, possible => (possible ? this.brancher() : this.debrancher()));
    });
  }

  ngOnDestroy(): void {
    this.arreterEcoute?.();
    this.debrancher();
  }

  private brancher(): void {
    if (this.branchee) return;
    this.branchee = true;
    const hote = this.hote.nativeElement;
    hote.addEventListener('pointerenter', this.surEntree, { passive: true });
    hote.addEventListener('pointermove', this.surMouvement, { passive: true });
    hote.addEventListener('pointerleave', this.surSortie, { passive: true });
  }

  private debrancher(): void {
    if (!this.branchee) return;
    this.branchee = false;
    const hote = this.hote.nativeElement;
    hote.removeEventListener('pointerenter', this.surEntree);
    hote.removeEventListener('pointermove', this.surMouvement);
    hote.removeEventListener('pointerleave', this.surSortie);
    this.surSortie();
  }

  // Cadre mesuré à l'entrée, avant tout déplacement : le centre de référence ne bouge pas
  private surEntree = (): void => {
    this.cadre = this.hote.nativeElement.getBoundingClientRect();
  };

  private surMouvement = (evenement: PointerEvent): void => {
    if (evenement.pointerType !== 'mouse') return;
    const cadre = this.cadre ?? (this.cadre = this.hote.nativeElement.getBoundingClientRect());
    const borne = (v: number) => Math.min(Math.max(v, -ECART_MAX), ECART_MAX);
    this.dx = borne((evenement.clientX - (cadre.left + cadre.width / 2)) * FORCE);
    this.dy = borne((evenement.clientY - (cadre.top + cadre.height / 2)) * FORCE);
    if (!this.image) {
      this.image = requestAnimationFrame(this.appliquer);
    }
  };

  private appliquer = (): void => {
    this.image = 0;
    const style = this.hote.nativeElement.style;
    style.setProperty('--magnetique-x', this.dx.toFixed(1) + 'px');
    style.setProperty('--magnetique-y', this.dy.toFixed(1) + 'px');
  };

  // Retour au repos avec le ressort de la transition CSS
  private surSortie = (): void => {
    cancelAnimationFrame(this.image);
    this.image = 0;
    this.cadre = undefined;
    const style = this.hote.nativeElement.style;
    style.removeProperty('--magnetique-x');
    style.removeProperty('--magnetique-y');
  };
}
