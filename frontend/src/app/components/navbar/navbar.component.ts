import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../services/theme.service';

interface LienNavigation {
  chemin: string;
  libelle: string;
}

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class NavbarComponent implements OnInit, OnDestroy {
  // Le nom à gauche mène à l'accueil ; « Parcours » correspond à la page /profile
  readonly liens: LienNavigation[] = [
    { chemin: '/projects', libelle: 'Projets' },
    { chemin: '/skills', libelle: 'Compétences' },
    { chemin: '/profile', libelle: 'Parcours' },
    { chemin: '/contact', libelle: 'Contact' }
  ];

  menuOuvert = false;
  isDark = false;

  @ViewChild('boutonMenu') private boutonMenu?: ElementRef<HTMLButtonElement>;

  private abonnements = new Subscription();

  constructor(public themeService: ThemeService, private router: Router) {}

  ngOnInit(): void {
    this.abonnements.add(this.themeService.isDark$.subscribe(dark => this.isDark = dark));
    // Toute navigation (lien, retour arrière) referme le menu mobile. Les liens ne le ferment pas
    // au clic : sinon il serait déjà fermé ici et le focus ne serait pas déplacé
    this.abonnements.add(this.router.events.subscribe(evenement => {
      if (evenement instanceof NavigationEnd && this.menuOuvert) {
        this.fermerMenuVersContenu();
      }
    }));
  }

  ngOnDestroy(): void {
    this.abonnements.unsubscribe();
  }

  basculerMenu(): void {
    this.menuOuvert = !this.menuOuvert;
  }

  // Lien vers la page déjà affichée : le routeur ignore cette navigation (onSameUrlNavigation
  // par défaut) et aucun NavigationEnd n'arrive ; le menu est donc refermé ici
  surClicLien(chemin: string): void {
    if (this.menuOuvert && this.router.url.split(/[?#]/)[0] === chemin) {
      this.fermerMenuVersContenu();
    }
  }

  // Le lien cliqué disparaît avec le panneau : sans cela le focus retomberait sur <body>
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

  basculerTheme(): void {
    this.themeService.toggle();
  }
}
