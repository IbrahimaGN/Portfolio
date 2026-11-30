import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  template: `
    <main id="contenu" class="connexion" tabindex="-1">
      <section class="carte connexion-carte" aria-labelledby="connexion-titre">
        <div class="connexion-entete">
          <p class="libelle">Administration</p>
          <h1 class="titre-2" id="connexion-titre">Connexion</h1>
          <p class="petit">Espace réservé à la gestion du portfolio.</p>
        </div>

        @if (errorMessage) {
          <div class="erreur" role="alert">
            <app-icone nom="triangle-alert" [taille]="18"></app-icone>
            <span>{{ errorMessage }}</span>
          </div>
        }

        <form #loginForm="ngForm" (ngSubmit)="onLogin(loginForm)" class="admin-formulaire">
          <div class="champ">
            <label class="champ-libelle" for="login-email">Adresse e-mail</label>
            <input
              type="email"
              id="login-email"
              [(ngModel)]="email"
              #emailCtrl="ngModel"
              name="email"
              required
              email
              maxlength="254"
              autocomplete="username"
              placeholder="nom@domaine.com"
              class="champ-saisie"
              [attr.aria-invalid]="emailCtrl.invalid && (emailCtrl.touched || loginForm.submitted)"
              [attr.aria-describedby]="emailCtrl.invalid && (emailCtrl.touched || loginForm.submitted) ? 'login-email-erreur' : null"
            />
            @if (emailCtrl.invalid && (emailCtrl.touched || loginForm.submitted)) {
              <p id="login-email-erreur" class="champ-message-erreur">
                {{ emailCtrl.errors?.['required'] ? 'Indiquez votre adresse e-mail.' : 'Adresse e-mail invalide, par exemple nom@domaine.com.' }}
              </p>
            }
          </div>

          <div class="champ">
            <label class="champ-libelle" for="login-password">Mot de passe</label>
            <div class="mot-de-passe">
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="login-password"
                [(ngModel)]="password"
                #passwordCtrl="ngModel"
                name="password"
                required
                autocomplete="current-password"
                class="champ-saisie"
                [attr.aria-invalid]="passwordCtrl.invalid && (passwordCtrl.touched || loginForm.submitted)"
                [attr.aria-describedby]="passwordCtrl.invalid && (passwordCtrl.touched || loginForm.submitted) ? 'login-password-erreur' : null"
              />
              <button
                type="button"
                (click)="showPassword = !showPassword"
                class="afficher"
                [attr.aria-label]="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                [attr.aria-pressed]="showPassword"
              >
                <app-icone [nom]="showPassword ? 'eye-off' : 'eye'" [taille]="18"></app-icone>
              </button>
            </div>
            @if (passwordCtrl.invalid && (passwordCtrl.touched || loginForm.submitted)) {
              <p id="login-password-erreur" class="champ-message-erreur">Indiquez votre mot de passe.</p>
            }
          </div>

          <button type="submit" [disabled]="loading" class="bouton bouton-principal">
            @if (loading) {
              <app-icone nom="loader-circle" [taille]="18"></app-icone>Connexion en cours
            } @else {
              Se connecter
            }
          </button>
        </form>

        <a routerLink="/" class="retour">
          <app-icone nom="arrow-left" [taille]="16"></app-icone>Retour au site
        </a>
      </section>
    </main>
    `,
  styles: [`
    .connexion {
      display: grid;
      place-items: center;
      min-height: 100vh;
      min-height: 100dvh;
      padding: var(--space-6) var(--space-4);
    }
    .connexion-carte {
      display: grid;
      gap: var(--space-6);
      width: 100%;
      max-width: 400px;
      padding: var(--space-8);
      @media (max-width: 639px) { padding: var(--space-6) var(--space-4); }
    }
    .connexion-entete {
      display: grid;
      gap: var(--space-2);
    }
    .erreur {
      display: flex;
      align-items: flex-start;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      font-size: 15px;
      line-height: 22px;
      color: var(--encre);
      background: var(--danger-doux);
      border-radius: var(--radius-md);
      app-icone { margin-top: 2px; color: var(--danger); }
    }
    .mot-de-passe {
      position: relative;
      .champ-saisie { padding-right: 48px; }
    }
    .afficher {
      position: absolute;
      top: 50%;
      right: var(--space-1);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 36px;
      color: var(--encre-2);
      background: transparent;
      border: 0;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transform: translateY(-50%);
      &:hover { color: var(--encre); background: var(--creux); }
    }
    .bouton-principal { width: 100%; }
    .retour {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      justify-self: start;
      padding-top: var(--space-4);
      font-size: 14px;
      color: var(--encre-2);
      &:hover { color: var(--accent); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminLoginComponent {
  email = '';
  password = '';
  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMessage = 'Veuillez saisir une adresse e-mail valide et votre mot de passe.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.errorMessage = res.message || 'Identifiants invalides.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Identifiants invalides ou serveur indisponible.';
      }
    });
  }
}
