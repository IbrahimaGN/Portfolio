import { AfterViewInit, Directive, ElementRef, HostListener, OnDestroy } from '@angular/core';

const FOCALISABLES = 'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// Fenêtre modale de l'administration (posée sur l'élément role="dialog") : à l'ouverture le focus
// entre dans la fenêtre (premier champ), Tab et Maj+Tab restent dedans, et à la fermeture le focus
// revient à l'élément qui l'a ouverte ; si cet élément a disparu entre-temps (liste rechargée),
// il va au titre de la page. Le défilement de la page est bloqué pendant ce temps.
@Directive({
  selector: '[appPiegeFocus]',
  standalone: false
})
export class PiegeFocusDirective implements AfterViewInit, OnDestroy {
  // Élément actif au moment de l'ouverture (le bouton « Modifier » ou « Nouveau… »)
  private origine = document.activeElement as HTMLElement | null;

  constructor(private hote: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    // Le viewport prend le débordement de <html> (overflow-x: clip) : c'est lui qu'on bloque
    document.documentElement.classList.add('defilement-bloque');
    const premierChamp = this.hote.nativeElement.querySelector<HTMLElement>('input:not([type="hidden"]):not([type="file"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)');
    (premierChamp ?? this.focalisables()[0])?.focus();
  }

  ngOnDestroy(): void {
    document.documentElement.classList.remove('defilement-bloque');
    if (this.origine && this.origine !== document.body && document.contains(this.origine)) {
      this.origine.focus();
      return;
    }
    // Repli : le titre de la page (focalisable par script seulement)
    const titre = document.querySelector<HTMLElement>('#contenu h1');
    if (titre) {
      titre.tabIndex = -1;
      titre.focus();
    }
  }

  @HostListener('keydown', ['$event'])
  garderLeFocus(evenement: KeyboardEvent): void {
    if (evenement.key !== 'Tab') return;
    const liste = this.focalisables();
    if (!liste.length) return;
    const premier = liste[0];
    const dernier = liste[liste.length - 1];
    if (evenement.shiftKey && document.activeElement === premier) {
      evenement.preventDefault();
      dernier.focus();
    } else if (!evenement.shiftKey && document.activeElement === dernier) {
      evenement.preventDefault();
      premier.focus();
    }
  }

  // Éléments focalisables visibles (un élément en display: none n'a pas d'offsetParent)
  private focalisables(): HTMLElement[] {
    return Array.from(this.hote.nativeElement.querySelectorAll<HTMLElement>(FOCALISABLES))
      .filter(element => element.offsetParent !== null);
  }
}
