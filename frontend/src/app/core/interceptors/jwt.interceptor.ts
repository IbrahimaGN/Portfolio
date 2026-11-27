import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService, private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();
    // Le jeton n'est envoyé qu'à notre API, jamais à un service tiers
    const versNotreApi = request.url.startsWith(environment.apiUrl);

    if (token && versNotreApi) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Jeton expiré ou invalide : on ferme la session et on renvoie vers la connexion
        // (sauf pour la tentative de connexion elle-même, dont l'erreur est affichée par le formulaire)
        const estConnexion = request.url.endsWith('/auth/login');
        if (error.status === 401 && token && versNotreApi && !estConnexion) {
          this.authService.logout();
          this.router.navigate(['/admin/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
