import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy } from '@angular/core';
import { MOUVEMENT_REDUIT, mouvementReduit, surveillerMedia } from './preferences';

/** Durée du comptage (jeton --duree-lente) */
const DUREE = 1400;

/**
 * Compteur animé (bande de chiffres de l'accueil) : le nombre défile de 0 à sa valeur quand
 * l'élément entre dans l'écran, une seule fois.
 *
 * Animation seulement visuelle : l'élément porteur est aria-hidden="true" et la valeur finale est
 * écrite à côté pour les lecteurs d'écran. La directive écrit elle-même le texte de l'élément
 * (le gabarit le laisse vide). Avec des mouvements réduits, sans IntersectionObserver ou après le
 * premier comptage, la valeur s'affiche directement. Largeur réservée en CSS (chiffres tabulaires
 * et min-inline-size en ch) : le comptage ne décale rien.
 */
@Directive({
  selector: '[appCompteur]',
  standalone: false
})
export class CompteurDirective implements OnChanges, AfterViewInit, OnDestroy {
  @Input({ required: true }) appCompteur!: number;

  private observateur?: IntersectionObserver;
  private arreterEcoute?: () => void;
  private image = 0;
  // Comptage fait (ou inutile) : les valeurs suivantes s'affichent telles quelles
  private termine = mouvementReduit() || !('IntersectionObserver' in window);

  constructor(private hote: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnChanges(): void {
    // Avant son passage à l'écran, un compteur à animer affiche 0 (jamais la valeur puis 0)
    if (this.termine) {
      this.afficher(this.appCompteur);
    } else if (!this.image) {
      this.afficher(0);
    }
  }

  ngAfterViewInit(): void {
    if (this.termine) return;
    this.zone.runOutsideAngular(() => {
      this.arreterEcoute = surveillerMedia(MOUVEMENT_REDUIT, reduit => {
        if (reduit) this.terminer();
      });
      if (this.termine) return;
      this.observateur = new IntersectionObserver(entrees => {
        if (entrees.some(entree => entree.isIntersecting)) {
          this.observateur?.disconnect();
          this.compter();
        }
      }, { threshold: 0.6 });
      this.observateur.observe(this.hote.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.observateur?.disconnect();
    this.arreterEcoute?.();
    cancelAnimationFrame(this.image);
  }

  private compter(): void {
    const debut = performance.now();
    const pas = (maintenant: number) => {
      const t = Math.min((maintenant - debut) / DUREE, 1);
      // Sortie exponentielle : rapide au début, ralentit en approchant de la valeur
      const progression = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      // La cible est relue à chaque image : une valeur mise à jour pendant le comptage est rejointe
      this.afficher(Math.round(this.appCompteur * progression));
      if (t < 1) {
        this.image = requestAnimationFrame(pas);
      } else {
        this.terminer();
      }
    };
    this.image = requestAnimationFrame(pas);
  }

  private terminer(): void {
    cancelAnimationFrame(this.image);
    this.image = 0;
    this.termine = true;
    this.observateur?.disconnect();
    this.afficher(this.appCompteur);
  }

  private afficher(valeur: number): void {
    this.hote.nativeElement.textContent = String(valeur ?? '');
  }
}
