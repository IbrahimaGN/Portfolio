import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, NavigationError, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ThemeService } from './services/theme.service';
import { SeoService } from './services/seo.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'portfolio-frontend';

  // Sur /admin, la navbar et le footer publics sont masqués (l'admin a son propre menu)
  isAdminRoute = this.estRouteAdmin(window.location.pathname);

  private navigationSub?: Subscription;

  constructor(private themeService: ThemeService, private router: Router, private seo: SeoService) {}

  ngOnInit(): void {
    this.themeService.initTheme();

    this.navigationSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isAdminRoute = this.estRouteAdmin(event.urlAfterRedirects);
        // Une adresse inconnue est redirigée vers l'accueil par la route « ** » : pas d'indexation (soft 404)
        const adresseInconnue =
          event.urlAfterRedirects.split(/[?#]/)[0] === '/' && event.url.split(/[?#]/)[0] !== '/';
        this.seo.mettreAJour(event.urlAfterRedirects, this.router.routerState.snapshot.root, this.isAdminRoute, adresseInconnue);
      } else if (event instanceof NavigationError && this.estEchecChargementModule(event.error)) {
        // Après un redéploiement, un onglet resté ouvert réclame un ancien fichier JS qui n'existe plus :
        // on recharge la page sur l'URL demandée pour récupérer la nouvelle version
        // (une seule fois par minute, pour éviter une boucle si le réseau est coupé)
        const cle = 'rechargement_module';
        const dernier = Number(sessionStorage.getItem(cle) || 0);
        if (Date.now() - dernier > 60_000) {
          sessionStorage.setItem(cle, String(Date.now()));
          window.location.assign(event.url);
        }
      }
    });
  }

  private estEchecChargementModule(erreur: unknown): boolean {
    const texte = String((erreur as { message?: string })?.message ?? erreur);
    // Messages selon le navigateur pour un import() dynamique en échec (builder esbuild) :
    // Chrome « Failed to fetch dynamically imported module », Firefox « error loading dynamically
    // imported module », Safari « Importing a module script failed » (ChunkLoadError : ancien webpack)
    return /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i.test(texte);
  }

  ngOnDestroy(): void {
    this.navigationSub?.unsubscribe();
  }

  private estRouteAdmin(url: string): boolean {
    return url === '/admin' || url.startsWith('/admin/') || url.startsWith('/admin?');
  }
}
