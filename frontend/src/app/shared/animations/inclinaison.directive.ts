import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit } from '@angular/core';
import { POINTEUR_PRECIS, surveillerMedia } from './preferences';

/**
 * Légère inclinaison 3D d'une carte qui suit le pointeur (site public seulement).
 * Active uniquement avec une souris ou un pavé tactile (survol et pointeur précis) et des
 * mouvements non réduits ; la directive se branche et se débranche quand ces conditions changent.
 * Elle pose --inclinaison-x et --inclinaison-y sur la carte, une fois par image (requestAnimationFrame) ;
 * la transformation elle-même est écrite en CSS (.carte-vivante:hover, styles.scss).
 */
@Directive({
  selector: '[appInclinaison]',
  standalone: false
})
export class InclinaisonDirective implements OnInit, OnDestroy {
  /** Inclinaison maximale, en degrés (5 par défaut) */
  @Input() appInclinaison: number | '' = '';

  private arreterEcoute?: () => void;
  private branchee = false;
  private cadre?: DOMRect;
  private image = 0;
  private x = 0.5;
  private y = 0.5;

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

  // Cadre mesuré une fois à l'entrée (avant toute inclinaison), pas à chaque mouvement
  private surEntree = (): void => {
    this.cadre = this.hote.nativeElement.getBoundingClientRect();
  };

  private surMouvement = (evenement: PointerEvent): void => {
    if (evenement.pointerType !== 'mouse') return;
    const cadre = this.cadre ?? (this.cadre = this.hote.nativeElement.getBoundingClientRect());
    if (!cadre.width || !cadre.height) return;
    this.x = (evenement.clientX - cadre.left) / cadre.width;
    this.y = (evenement.clientY - cadre.top) / cadre.height;
    if (!this.image) {
      this.image = requestAnimationFrame(this.appliquer);
    }
  };

  private appliquer = (): void => {
    this.image = 0;
    const max = Number(this.appInclinaison) || 5;
    const borne = (v: number) => Math.min(Math.max(v, 0), 1);
    const style = this.hote.nativeElement.style;
    style.setProperty('--inclinaison-x', ((0.5 - borne(this.y)) * 2 * max).toFixed(2) + 'deg');
    style.setProperty('--inclinaison-y', ((borne(this.x) - 0.5) * 2 * max).toFixed(2) + 'deg');
  };

  // Retour à plat (la transition CSS ramène la carte en douceur)
  private surSortie = (): void => {
    cancelAnimationFrame(this.image);
    this.image = 0;
    this.cadre = undefined;
    const style = this.hote.nativeElement.style;
    style.removeProperty('--inclinaison-x');
    style.removeProperty('--inclinaison-y');
  };
}
