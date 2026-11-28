import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  template: `
    <div class="login-wrapper animate-fade-in">
      <div class="glass-card login-card">
        <div class="login-header">
          <div class="login-badge">&lt;Admin /&gt;</div>
          <h2>Connexion Administration</h2>
          <p>Connectez-vous pour gérer votre portfolio en temps réel</p>
        </div>
    
        @if (errorMessage) {
          <div class="error-alert" role="alert">
            <app-icone nom="circle-alert"></app-icone>
            <span>{{ errorMessage }}</span>
          </div>
        }
    
        <form #loginForm="ngForm" (ngSubmit)="onLogin(loginForm)" class="login-form">
          <div class="form-group">
            <label class="form-label" for="login-email">Adresse Email</label>
            <div class="input-with-icon">
              <app-icone nom="mail"></app-icone>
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
                placeholder="admin@portfolio.com"
                class="form-input"
                />
              </div>
              @if (emailCtrl.invalid && (emailCtrl.touched || loginForm.submitted)) {
                <span class="field-error">
                  {{ emailCtrl.errors?.['required'] ? 'L’adresse email est obligatoire.' : 'Adresse email invalide.' }}
                </span>
              }
            </div>
    
            <div class="form-group">
              <label class="form-label" for="login-password">Mot de passe</label>
              <div class="input-with-icon">
                <app-icone nom="lock"></app-icone>
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  id="login-password"
                  [(ngModel)]="password"
                  #passwordCtrl="ngModel"
                  name="password"
                  required
                  autocomplete="current-password"
                  placeholder="••••••••••••"
                  class="form-input"
                  />
                  <button
                    type="button"
                    (click)="showPassword = !showPassword"
                    class="eye-toggle"
                    [attr.aria-label]="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                    [attr.aria-pressed]="showPassword"
                    >
                    <app-icone [nom]="showPassword ? 'eye-off' : 'eye'"></app-icone>
                  </button>
                </div>
                @if (passwordCtrl.invalid && (passwordCtrl.touched || loginForm.submitted)) {
                  <span class="field-error">
                    Le mot de passe est obligatoire.
                  </span>
                }
              </div>
    
              <button type="submit" [disabled]="loading" class="btn-primary submit-btn">
                @if (!loading) {
                  <span>
                    <app-icone nom="log-in"></app-icone> Se connecter
                  </span>
                }
                @if (loading) {
                  <span>
                    <app-icone nom="loader-circle"></app-icone> Authentification...
                  </span>
                }
              </button>
            </form>
    
            <div class="login-footer">
              <a routerLink="/" class="back-link">
                <app-icone nom="arrow-left"></app-icone> Retour au Portfolio Public
              </a>
            </div>
          </div>
        </div>
    `,
  styles: [`
    .login-wrapper {
      min-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .login-card {
      max-width: 440px;
      width: 100%;
      padding: 2.5rem 2rem;
    }
    .login-header {
      text-align: center;
      margin-bottom: 2rem;
      h2 {
        font-size: 1.5rem;
        font-weight: 800;
        margin: 0.75rem 0 0.25rem;
      }
      p {
        color: var(--text-muted);
        font-size: 0.875rem;
      }
    }
    .login-badge {
      display: inline-block;
      background: var(--gradient-main);
      color: var(--sur-accent);
      font-family: var(--font-mono);
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0.3rem 0.75rem;
      border-radius: 0.5rem;
    }
    .input-with-icon {
      position: relative;
      display: flex;
      align-items: center;
      app-icone {
        position: absolute;
        left: 1rem;
        color: var(--text-muted);
      }
      input {
        padding-left: 2.5rem;
        padding-right: 2.5rem;
      }
    }
    .eye-toggle {
      position: absolute;
      right: 0.75rem;
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 0.25rem;
      app-icone {
        position: static;
      }
    }
    .submit-btn {
      width: 100%;
      margin-top: 1rem;
      padding: 0.85rem;
    }
    .error-alert {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border-radius: 0.625rem;
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #f87171;
      font-size: 0.85rem;
      margin-bottom: 1.25rem;
    }
    .login-footer {
      text-align: center;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--glass-border);
    }
    .back-link {
      font-size: 0.85rem;
      color: var(--text-muted);
      &:hover {
        color: var(--accent-primary);
      }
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
      this.errorMessage = 'Veuillez saisir une adresse email valide et votre mot de passe.';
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
