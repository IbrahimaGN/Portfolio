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
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Mot de passe</h1>
        <p>Modifiez le mot de passe du compte administrateur.</p>
      </div>
    </header>

    <div class="admin-cadre carte-mdp">
      <form #passwordForm="ngForm" (ngSubmit)="changerMotDePasse(passwordForm)" class="admin-formulaire">
        <div class="champ">
          <label class="champ-libelle" for="pwd-current">Mot de passe actuel</label>
          <input
            [type]="afficher ? 'text' : 'password'"
            id="pwd-current"
            name="currentPassword"
            [(ngModel)]="motDePasseActuel"
            #actuelCtrl="ngModel"
            required
            autocomplete="current-password"
            class="champ-saisie"
            [attr.aria-invalid]="actuelCtrl.invalid && (actuelCtrl.touched || passwordForm.submitted)"
            [attr.aria-describedby]="actuelCtrl.invalid && (actuelCtrl.touched || passwordForm.submitted) ? 'pwd-current-erreur' : null"
          />
          @if (actuelCtrl.invalid && (actuelCtrl.touched || passwordForm.submitted)) {
            <p id="pwd-current-erreur" class="champ-message-erreur">Le mot de passe actuel est obligatoire.</p>
          }
        </div>

        <div class="champ">
          <label class="champ-libelle" for="pwd-new">Nouveau mot de passe</label>
          <input
            [type]="afficher ? 'text' : 'password'"
            id="pwd-new"
            name="newPassword"
            [(ngModel)]="nouveauMotDePasse"
            #nouveauCtrl="ngModel"
            required
            minlength="12"
            autocomplete="new-password"
            class="champ-saisie"
            [attr.aria-invalid]="(nouveauCtrl.touched || passwordForm.submitted) && !!erreurNouveau"
            [attr.aria-describedby]="(nouveauCtrl.touched || passwordForm.submitted) && erreurNouveau ? 'pwd-new-aide pwd-new-erreur' : 'pwd-new-aide'"
          />
          <p id="pwd-new-aide" class="champ-aide">12 caractères au minimum, différent du mot de passe actuel.</p>
          @if ((nouveauCtrl.touched || passwordForm.submitted) && erreurNouveau) {
            <p id="pwd-new-erreur" class="champ-message-erreur">{{ erreurNouveau }}</p>
          }
        </div>

        <div class="champ">
          <label class="champ-libelle" for="pwd-confirm">Confirmation du nouveau mot de passe</label>
          <input
            [type]="afficher ? 'text' : 'password'"
            id="pwd-confirm"
            name="confirmation"
            [(ngModel)]="confirmation"
            #confirmCtrl="ngModel"
            required
            autocomplete="new-password"
            class="champ-saisie"
            [attr.aria-invalid]="(confirmCtrl.touched || passwordForm.submitted) && !!erreurConfirmation"
            [attr.aria-describedby]="(confirmCtrl.touched || passwordForm.submitted) && erreurConfirmation ? 'pwd-confirm-erreur' : null"
          />
          @if ((confirmCtrl.touched || passwordForm.submitted) && erreurConfirmation) {
            <p id="pwd-confirm-erreur" class="champ-message-erreur">{{ erreurConfirmation }}</p>
          }
        </div>

        <label class="admin-case">
          <input type="checkbox" name="afficher" [(ngModel)]="afficher" />
          <span>Afficher les mots de passe</span>
        </label>

        <div class="admin-pied">
          <button type="submit" [disabled]="enCours" class="bouton bouton-principal">
            @if (enCours) {
              <app-icone nom="loader-circle" [taille]="18"></app-icone>Modification en cours
            } @else {
              Changer le mot de passe
            }
          </button>
        </div>
      </form>
    </div>
    `,
  styles: [`
    .carte-mdp {
      max-width: 560px;
      padding: var(--space-8);
      @media (max-width: 639px) { padding: var(--space-6) var(--space-4); }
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
