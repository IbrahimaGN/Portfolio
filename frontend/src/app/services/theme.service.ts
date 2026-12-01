import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

type Theme = 'light' | 'dark';

/**
 * Thème clair ou sombre, porté par la classe `dark` sur <html>.
 * Sans choix enregistré, le site suit la préférence du système (et ses changements) ;
 * dès que l'utilisateur choisit, son choix est enregistré et appliqué.
 * Le script inline de index.html applique la même règle avant le démarrage d'Angular.
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private storageKey = 'portfolio-theme';
  private isDarkSubject = new BehaviorSubject<boolean>(document.documentElement.classList.contains('dark'));
  public isDark$ = this.isDarkSubject.asObservable();

  private requeteSysteme: MediaQueryList | null =
    typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  private ecouteActive = false;

  constructor() {
    this.initTheme();
  }

  initTheme(): void {
    const choix = this.lireChoix();
    this.appliquer(choix ? choix === 'dark' : this.systemeSombre());

    // Suivre le système tant que l'utilisateur n'a rien choisi (écouteur posé une seule fois)
    if (this.requeteSysteme && !this.ecouteActive) {
      this.ecouteActive = true;
      this.requeteSysteme.addEventListener('change', evenement => {
        if (!this.lireChoix()) {
          this.appliquer(evenement.matches);
        }
      });
    }
  }

  toggle(): void {
    const sombre = !this.isDarkSubject.value;
    this.appliquer(sombre);
    this.enregistrerChoix(sombre ? 'dark' : 'light');
  }

  isDark(): boolean {
    return this.isDarkSubject.value;
  }

  private appliquer(sombre: boolean): void {
    document.documentElement.classList.toggle('dark', sombre);
    this.majCouleurNavigateur(sombre);
    if (this.isDarkSubject.value !== sombre) {
      this.isDarkSubject.next(sombre);
    }
  }

  // Couleur de l'interface du navigateur (barre d'adresse mobile) = jeton « fond » du thème effectif.
  // index.html pose deux balises selon le thème du système, valables jusqu'au démarrage d'Angular ;
  // le service les remplace par une seule balise, sans media, qui suit aussi le choix de l'utilisateur.
  private majCouleurNavigateur(sombre: boolean): void {
    const balises = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
    let balise = balises.shift();
    balises.forEach(autre => autre.remove());
    if (!balise) {
      balise = document.createElement('meta');
      balise.name = 'theme-color';
      document.head.appendChild(balise);
    }
    balise.removeAttribute('media');
    balise.content = sombre ? '#0B0E13' : '#F4F5F7';
  }

  private systemeSombre(): boolean {
    return !!this.requeteSysteme?.matches;
  }

  // localStorage peut être indisponible (navigation privée, stockage bloqué) : le thème
  // fonctionne alors sans mémoriser le choix
  private lireChoix(): Theme | null {
    try {
      const valeur = localStorage.getItem(this.storageKey);
      return valeur === 'light' || valeur === 'dark' ? valeur : null;
    } catch {
      return null;
    }
  }

  private enregistrerChoix(theme: Theme): void {
    try {
      localStorage.setItem(this.storageKey, theme);
    } catch {
      // Choix appliqué pour la session en cours seulement
    }
  }
}
