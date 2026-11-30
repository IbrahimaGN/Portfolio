import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';

@Component({
  selector: 'app-profile-manager',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Profil</h1>
        <p>Informations publiques du site : identité, coordonnées, réseaux, photo et CV.</p>
      </div>
    </header>

    @if (chargement) {
      <div class="etat-chargement">
        <app-icone nom="loader-circle" [taille]="18"></app-icone>Chargement du profil
      </div>
    }

    @if (erreurChargement) {
      <div class="bandeau-etat bandeau-etat-erreur bandeau" role="alert">
        <app-icone nom="triangle-alert" [taille]="18"></app-icone>
        <span class="bandeau-texte">Impossible de charger le profil. Le formulaire reste verrouillé pour ne pas écraser vos données.</span>
        <button type="button" (click)="loadProfile()" class="bouton admin-bouton-petit">
          <app-icone nom="rotate-cw"></app-icone>Réessayer
        </button>
      </div>
    }

    <form #profileForm="ngForm" (ngSubmit)="saveProfile(profileForm)" class="admin-formulaire">
      <!-- Tout le formulaire (envois de fichiers compris) est désactivé tant que le profil n'est pas chargé -->
      <fieldset class="admin-formulaire profil" [disabled]="!charge">
        <legend class="visuellement-masque">Profil public</legend>
        <p class="petit">Les champs marqués d'un astérisque (*) sont obligatoires.</p>

        <section class="admin-cadre bloc" aria-labelledby="profil-medias">
          <h2 class="titre-3" id="profil-medias">Photo et CV</h2>
          <div class="admin-rangee">
            <div class="champ">
              <label class="champ-libelle" for="profile-avatarUrl">Photo de profil</label>
              <div class="photo">
                @if (profile.avatarUrl) {
                  <img [src]="profile.avatarUrl" alt="Photo de profil actuelle" class="avatar" />
                } @else {
                  <span class="avatar avatar-vide meta">Aucune photo</span>
                }
                <div class="admin-champ-fichier">
                  <input type="text" id="profile-avatarUrl" [(ngModel)]="profile.avatarUrl" name="avatarUrl" maxlength="500" class="champ-saisie" placeholder="https://…" />
                  <label class="bouton admin-fichier" [class.admin-fichier-inactif]="!charge || uploadingAvatar">
                    <app-icone [nom]="uploadingAvatar ? 'loader-circle' : 'camera'" [taille]="18"></app-icone>
                    <span>{{ uploadingAvatar ? 'Envoi en cours' : 'Téléverser' }}</span>
                    <input type="file" (change)="onAvatarSelected($event)" [disabled]="!charge || uploadingAvatar" accept="image/*" class="visuellement-masque" aria-label="Téléverser une photo de profil" />
                  </label>
                </div>
              </div>
            </div>
            <div class="champ">
              <label class="champ-libelle" for="profile-cvUrl">CV</label>
              <div class="admin-champ-fichier">
                <input type="text" id="profile-cvUrl" [(ngModel)]="profile.cvUrl" name="cvUrl" maxlength="500" class="champ-saisie" placeholder="https://…" aria-describedby="profile-cv-aide" />
                <label class="bouton admin-fichier" [class.admin-fichier-inactif]="!charge || uploadingCv">
                  <app-icone [nom]="uploadingCv ? 'loader-circle' : 'file-down'" [taille]="18"></app-icone>
                  <span>{{ uploadingCv ? 'Envoi en cours' : 'Téléverser' }}</span>
                  <input type="file" (change)="onCvSelected($event)" [disabled]="!charge || uploadingCv" accept="application/pdf" class="visuellement-masque" aria-label="Téléverser le CV (PDF)" aria-describedby="profile-cv-aide" />
                </label>
              </div>
              <p class="champ-aide" id="profile-cv-aide">Fichier PDF uniquement, hébergé sur Cloudinary.</p>
            </div>
          </div>
        </section>

        <section class="admin-cadre bloc" aria-labelledby="profil-identite">
          <h2 class="titre-3" id="profil-identite">Identité</h2>
          <div class="admin-rangee">
            <div class="champ">
              <label class="champ-libelle" for="profile-fullName">Nom complet <span class="admin-requis" aria-hidden="true">*</span></label>
              <input type="text" id="profile-fullName" [(ngModel)]="profile.fullName" #nomCtrl="ngModel" name="fullName" maxlength="100" required class="champ-saisie"
                placeholder="Prénom Nom" [attr.aria-invalid]="nomCtrl.invalid && (nomCtrl.touched || profileForm.submitted)"
                [attr.aria-describedby]="nomCtrl.invalid && (nomCtrl.touched || profileForm.submitted) ? 'profile-fullName-erreur' : null" />
              @if (nomCtrl.invalid && (nomCtrl.touched || profileForm.submitted)) {
                <p id="profile-fullName-erreur" class="champ-message-erreur">Indiquez le nom complet.</p>
              }
            </div>
            <div class="champ">
              <label class="champ-libelle" for="profile-title">Métier <span class="admin-requis" aria-hidden="true">*</span></label>
              <input type="text" id="profile-title" [(ngModel)]="profile.title" #metierCtrl="ngModel" name="title" maxlength="150" required class="champ-saisie"
                placeholder="Data analyst et développeur full stack" [attr.aria-invalid]="metierCtrl.invalid && (metierCtrl.touched || profileForm.submitted)"
                [attr.aria-describedby]="metierCtrl.invalid && (metierCtrl.touched || profileForm.submitted) ? 'profile-title-erreur' : null" />
              @if (metierCtrl.invalid && (metierCtrl.touched || profileForm.submitted)) {
                <p id="profile-title-erreur" class="champ-message-erreur">Indiquez le métier affiché sur le site.</p>
              }
            </div>
          </div>
          <div class="champ">
            <label class="champ-libelle" for="profile-bio">Présentation <span class="admin-requis" aria-hidden="true">*</span></label>
            <textarea id="profile-bio" [(ngModel)]="profile.bio" #bioCtrl="ngModel" name="bio" maxlength="5000" required rows="5" class="champ-saisie"
              placeholder="Ce que vous faites, pour qui, avec quels outils" [attr.aria-invalid]="bioCtrl.invalid && (bioCtrl.touched || profileForm.submitted)"
              [attr.aria-describedby]="bioCtrl.invalid && (bioCtrl.touched || profileForm.submitted) ? 'profile-bio-erreur' : null"></textarea>
            @if (bioCtrl.invalid && (bioCtrl.touched || profileForm.submitted)) {
              <p id="profile-bio-erreur" class="champ-message-erreur">Rédigez la présentation.</p>
            }
          </div>
          <div class="champ">
            <label class="champ-libelle" for="profile-status">Disponibilité</label>
            <input type="text" id="profile-status" [(ngModel)]="profile.status" name="status" maxlength="150" class="champ-saisie" placeholder="Disponible pour une mission en data et BI" />
          </div>
        </section>

        <section class="admin-cadre bloc" aria-labelledby="profil-coordonnees">
          <h2 class="titre-3" id="profil-coordonnees">Coordonnées</h2>
          <div class="admin-rangee">
            <div class="champ">
              <label class="champ-libelle" for="profile-email">Adresse e-mail <span class="admin-requis" aria-hidden="true">*</span></label>
              <input type="email" email id="profile-email" [(ngModel)]="profile.email" #emailCtrl="ngModel" name="email" maxlength="254" required class="champ-saisie"
                placeholder="nom@domaine.com" [attr.aria-invalid]="emailCtrl.invalid && (emailCtrl.touched || profileForm.submitted)"
                [attr.aria-describedby]="emailCtrl.invalid && (emailCtrl.touched || profileForm.submitted) ? 'profile-email-erreur' : null" />
              @if (emailCtrl.invalid && (emailCtrl.touched || profileForm.submitted)) {
                <p id="profile-email-erreur" class="champ-message-erreur">
                  {{ emailCtrl.errors?.['required'] ? 'Indiquez l’adresse e-mail de contact.' : 'Adresse e-mail invalide, par exemple nom@domaine.com.' }}
                </p>
              }
            </div>
            <div class="champ">
              <label class="champ-libelle" for="profile-phone">Téléphone</label>
              <input type="text" id="profile-phone" [(ngModel)]="profile.phone" name="phone" maxlength="30" class="champ-saisie" placeholder="+221 77 000 00 00" />
            </div>
          </div>
          <div class="champ">
            <label class="champ-libelle" for="profile-location">Lieu</label>
            <input type="text" id="profile-location" [(ngModel)]="profile.location" name="location" maxlength="150" class="champ-saisie" placeholder="Dakar, Sénégal" />
          </div>
        </section>

        <section class="admin-cadre bloc" aria-labelledby="profil-reseaux">
          <h2 class="titre-3" id="profil-reseaux">Réseaux</h2>
          <div class="admin-rangee">
            <div class="champ">
              <label class="champ-libelle" for="profile-githubUrl">GitHub</label>
              <input type="text" id="profile-githubUrl" [(ngModel)]="profile.githubUrl" name="githubUrl" maxlength="500" class="champ-saisie" placeholder="https://github.com/compte" />
            </div>
            <div class="champ">
              <label class="champ-libelle" for="profile-linkedinUrl">LinkedIn</label>
              <input type="text" id="profile-linkedinUrl" [(ngModel)]="profile.linkedinUrl" name="linkedinUrl" maxlength="500" class="champ-saisie" placeholder="https://linkedin.com/in/profil" />
            </div>
          </div>
          <div class="champ">
            <label class="champ-libelle" for="profile-twitterUrl">X (Twitter)</label>
            <input type="text" id="profile-twitterUrl" [(ngModel)]="profile.twitterUrl" name="twitterUrl" maxlength="500" class="champ-saisie" placeholder="https://x.com/compte" />
          </div>
        </section>

        <div class="admin-pied">
          <button type="submit" [disabled]="saving || !charge" class="bouton bouton-principal">
            @if (saving) {
              <app-icone nom="loader-circle" [taille]="18"></app-icone>Enregistrement
            } @else {
              Enregistrer le profil
            }
          </button>
        </div>
      </fieldset>
    </form>
    `,
  styles: [`
    .bandeau {
      flex-wrap: wrap;
      margin-bottom: var(--space-6);
    }
    .bandeau-texte { flex: 1 1 240px; }
    .profil:disabled .bloc { opacity: 0.6; }
    .bloc {
      display: grid;
      gap: var(--space-6);
      padding: var(--space-6);
      @media (max-width: 639px) { padding: var(--space-4); }
    }
    .photo {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      .admin-champ-fichier { flex: 1; min-width: 0; }
    }
    /* Photo de profil : seul élément rond de la charte */
    .avatar {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 72px;
      height: 72px;
      object-fit: cover;
      text-align: center;
      background: var(--creux);
      border: 1px solid var(--ligne);
      border-radius: 50%;
    }
    .avatar-vide { padding: var(--space-2); font-size: 12px; line-height: 16px; }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProfileManagerComponent implements OnInit {
  profile: Profile = {
    fullName: '',
    title: '',
    bio: '',
    email: ''
  };

  // Tant que le profil n'est pas chargé, aucun enregistrement n'est possible
  // (sinon le PUT enverrait des champs vides et écraserait le profil en base)
  chargement = false;
  charge = false;
  erreurChargement = false;

  saving = false;
  uploadingAvatar = false;
  uploadingCv = false;

  constructor(private api: ApiService, private alertService: AdminAlertService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.chargement = true;
    this.charge = false;
    this.erreurChargement = false;
    this.api.getProfile().subscribe({
      next: res => {
        this.chargement = false;
        if (res.success) {
          // data peut être null si aucun profil n'existe encore : le formulaire sert alors à le créer
          if (res.data) {
            this.profile = { ...res.data };
          }
          this.charge = true;
        } else {
          this.erreurChargement = true;
        }
      },
      error: () => {
        this.chargement = false;
        this.erreurChargement = true;
      }
    });
  }

  onAvatarSelected(event: any): void {
    const file: File = event.target.files[0];
    event.target.value = '';
    if (file && this.charge) {
      this.uploadingAvatar = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingAvatar = false;
          if (res.success && res.url) {
            this.profile.avatarUrl = res.url;
            this.persistUploadedUrl('avatarUrl', res.url, 'Avatar téléversé avec succès');
          } else {
            this.alertService.erreur(res.message || 'Le téléversement de l’avatar a échoué.');
          }
        },
        error: (err) => {
          this.uploadingAvatar = false;
          this.alertService.erreurHttp(err, 'Le téléversement de l’avatar a échoué.');
        }
      });
    }
  }

  onCvSelected(event: any): void {
    const file: File = event.target.files[0];
    event.target.value = '';
    // Le CV est téléchargé par les visiteurs sous un nom en .pdf : seul un PDF est accepté
    if (file && file.type !== 'application/pdf') {
      this.alertService.erreur('Le CV doit être un fichier PDF.');
      return;
    }
    if (file && this.charge) {
      this.uploadingCv = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingCv = false;
          if (res.success && res.url) {
            this.profile.cvUrl = res.url;
            this.persistUploadedUrl('cvUrl', res.url, 'CV téléversé avec succès');
          } else {
            this.alertService.erreur(res.message || 'Le téléversement du CV a échoué.');
          }
        },
        error: (err) => {
          this.uploadingCv = false;
          this.alertService.erreurHttp(err, 'Le téléversement du CV a échoué.');
        }
      });
    }
  }

  // N'envoie que le champ modifié : le backend ne met à jour que les champs fournis
  private persistUploadedUrl(field: 'avatarUrl' | 'cvUrl', url: string, successMessage: string): void {
    // Aucun profil en base : un envoi partiel créerait un profil public avec des valeurs fictives
    if (!this.profile.id) {
      this.alertService.succes('Fichier téléversé : cliquez sur « Enregistrer » pour créer le profil avec ce fichier.');
      return;
    }
    this.api.updateProfile({ [field]: url }).subscribe({
      next: (res) => {
        if (res.success) {
          this.profile = { ...this.profile, [field]: url, id: res.data?.id ?? this.profile.id };
          this.alertService.succes(successMessage);
        } else {
          this.alertService.erreur(res.message || 'Le fichier a été téléversé, mais le profil n’a pas été enregistré.');
        }
      },
      error: (err) => this.alertService.erreurHttp(err, 'Le fichier a été téléversé, mais le profil n’a pas été enregistré.')
    });
  }

  saveProfile(form: NgForm): void {
    if (!this.charge) {
      return;
    }
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.alertService.erreur('Veuillez corriger les champs en erreur (champs * obligatoires, email valide).');
      return;
    }

    this.saving = true;
    this.api.updateProfile(this.profile).subscribe({
      next: (res) => {
        this.saving = false;
        if (res.success) {
          this.alertService.succes('Profil enregistré avec succès !');
        } else {
          this.alertService.erreur(res.message || 'Erreur lors de la sauvegarde');
        }
      },
      error: (err) => {
        this.saving = false;
        this.alertService.erreurHttp(err, 'Erreur serveur');
      }
    });
  }
}
