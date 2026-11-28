import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AdminAlertService } from '../shared/admin-alert.service';

// Règles alignées sur le backend (authController.changePassword)
const LONGUEUR_MIN = 12;
const OCTETS_MAX = 72; // limite de bcrypt, en octets UTF-8 (accents et emojis comptent plusieurs octets)

@Component({
  selector: 'app-change-password',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Mot de <span class="text-gradient">passe</span></h1>
          <p class="page-subtitle">Modifiez le mot de passe de votre compte administrateur</p>
        </div>
      </div>
    
      <div class="glass-card password-card">
        <form #passwordForm="ngForm" (ngSubmit)="changerMotDePasse(passwordForm)" class="password-form">
          <div class="form-group">
            <label class="form-label" for="pwd-current">Mot de passe actuel *</label>
            <input
              [type]="afficher ? 'text' : 'password'"
              id="pwd-current"
              name="currentPassword"
              [(ngModel)]="motDePasseActuel"
              #actuelCtrl="ngModel"
              required
              autocomplete="current-password"
              class="form-input"
              />
              @if (actuelCtrl.invalid && (actuelCtrl.touched || passwordForm.submitted)) {
                <span class="field-error">
                  Le mot de passe actuel est obligatoire.
                </span>
              }
            </div>
    
            <div class="form-group">
              <label class="form-label" for="pwd-new">Nouveau mot de passe * <span class="label-hint">(12 caractères minimum)</span></label>
              <input
                [type]="afficher ? 'text' : 'password'"
                id="pwd-new"
                name="newPassword"
                [(ngModel)]="nouveauMotDePasse"
                #nouveauCtrl="ngModel"
                required
                minlength="12"
                autocomplete="new-password"
                class="form-input"
                />
                @if ((nouveauCtrl.touched || passwordForm.submitted) && erreurNouveau) {
                  <span class="field-error">
                    {{ erreurNouveau }}
                  </span>
                }
              </div>
    
              <div class="form-group">
                <label class="form-label" for="pwd-confirm">Confirmation du nouveau mot de passe *</label>
                <input
                  [type]="afficher ? 'text' : 'password'"
                  id="pwd-confirm"
                  name="confirmation"
                  [(ngModel)]="confirmation"
                  #confirmCtrl="ngModel"
                  required
                  autocomplete="new-password"
                  class="form-input"
                  />
                  @if ((confirmCtrl.touched || passwordForm.submitted) && erreurConfirmation) {
                    <span class="field-error">
                      {{ erreurConfirmation }}
                    </span>
                  }
                </div>
    
                <label class="checkbox-label">
                  <input type="checkbox" name="afficher" [(ngModel)]="afficher" />
                  <span>Afficher les mots de passe</span>
                </label>
    
                <div class="form-actions">
                  <button type="submit" [disabled]="enCours" class="btn-primary">
                    @if (!enCours) {
                      <span><app-icone nom="key-round"></app-icone> Changer le mot de passe</span>
                    }
                    @if (enCours) {
                      <span><app-icone nom="loader-circle"></app-icone> Modification...</span>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
    `,
  styles: [`
    .manager-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-title { font-size: 1.75rem; font-weight: 800; }
    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .password-card { padding: 2rem; max-width: 560px; width: 100%; }
    .password-form { display: flex; flex-direction: column; gap: 0.25rem; }
    .label-hint { font-weight: 400; color: var(--text-muted); }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem; }
    .form-actions { display: flex; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
    @media (max-width: 600px) {
      .password-card { padding: 1.25rem 1rem; }
      .form-actions .btn-primary { width: 100%; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ChangePasswordComponent {
  motDePasseActuel = '';
  nouveauMotDePasse = '';
  confirmation = '';
  afficher = false;
  enCours = false;

  constructor(private authService: AuthService, private alertService: AdminAlertService) {}

  get erreurNouveau(): string {
    const valeur = this.nouveauMotDePasse;
    if (!valeur) {
      return 'Le nouveau mot de passe est obligatoire.';
    }
    if (valeur.length < LONGUEUR_MIN) {
      return `Le nouveau mot de passe doit contenir au moins ${LONGUEUR_MIN} caractères.`;
    }
    if (new TextEncoder().encode(valeur).length > OCTETS_MAX) {
      return 'Le nouveau mot de passe est trop long (72 octets maximum, les accents comptent double).';
    }
    if (valeur === this.motDePasseActuel) {
      return 'Le nouveau mot de passe doit être différent du mot de passe actuel.';
    }
    return '';
  }

  get erreurConfirmation(): string {
    if (!this.confirmation) {
      return 'Veuillez confirmer le nouveau mot de passe.';
    }
    if (this.confirmation !== this.nouveauMotDePasse) {
      return 'La confirmation ne correspond pas au nouveau mot de passe.';
    }
    return '';
  }

  changerMotDePasse(form: NgForm): void {
    if (form.invalid || this.erreurNouveau || this.erreurConfirmation) {
      form.control.markAllAsTouched();
      return;
    }

    this.enCours = true;
    this.authService.changePassword({
      currentPassword: this.motDePasseActuel,
      newPassword: this.nouveauMotDePasse
    }).subscribe({
      next: res => {
        this.enCours = false;
        if (res.success) {
          this.alertService.succes(res.message || 'Mot de passe mis à jour avec succès.');
          // Formulaire vidé (valeurs et états touched/submitted)
          form.resetForm({ currentPassword: '', newPassword: '', confirmation: '', afficher: false });
        } else {
          this.alertService.erreur(res.message || 'Le mot de passe n’a pas pu être modifié.');
        }
      },
      error: err => {
        this.enCours = false;
        this.alertService.erreurHttp(err, 'Le mot de passe n’a pas pu être modifié.');
      }
    });
  }
}
