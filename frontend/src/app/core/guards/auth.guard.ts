import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    if (this.authService.isLoggedIn()) {
      return true;
    }
    // Jeton absent ou expiré : on ferme proprement la session avant de renvoyer vers la connexion
    this.authService.logout();
    return this.router.createUrlTree(['/admin/login']);
  }

  // Même contrôle à chaque navigation entre les pages enfants de l'admin
  canActivateChild(): boolean | UrlTree {
    return this.canActivate();
  }
}
