import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';

@Component({
  selector: 'app-profile-manager',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Profil & <span class="text-gradient">Identité</span></h1>
          <p class="page-subtitle">Mettez à jour vos informations publiques, liens sociaux, avatar et CV</p>
        </div>
      </div>
    
      <!-- ÉTAT DE CHARGEMENT DU PROFIL -->
      @if (chargement) {
        <div class="glass-card load-state">
          <span><app-icone nom="loader-circle"></app-icone> Chargement du profil...</span>
        </div>
      }
    
      @if (erreurChargement) {
        <div class="glass-card load-state load-error" role="alert">
          <span><app-icone nom="triangle-alert"></app-icone> Impossible de charger le profil. Le formulaire reste verrouillé pour ne pas écraser vos données.</span>
          <button type="button" (click)="loadProfile()" class="btn-secondary">
            <app-icone nom="rotate-cw"></app-icone> Réessayer
          </button>
        </div>
      }
    
      <div class="glass-card profile-form-card">
        <form #profileForm="ngForm" (ngSubmit)="saveProfile(profileForm)">
          <!-- Tout le formulaire (uploads compris) est désactivé tant que le profil n'est pas chargé -->
          <fieldset class="profile-form" [disabled]="!charge">
    
            <!-- AVATAR & CV UPLOAD SECTION -->
            <div class="media-section">
              <!-- Avatar -->
              <div class="avatar-field-box">
                <div class="avatar-preview-box">
                  <img
                    [src]="profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'"
                    alt="Avatar"
                    class="avatar-thumb"
                    />
                  </div>
                  <div class="avatar-inputs">
                    <label class="form-label" for="profile-avatarUrl">Photo de profil / Avatar</label>
                    <div class="upload-input-row">
                      <input
                        type="text"
                        id="profile-avatarUrl"
                        [(ngModel)]="profile.avatarUrl"
                        name="avatarUrl"
                        maxlength="500"
                        class="form-input"
                        placeholder="URL ou téléversez ci-contre"
                        />
                        <label class="btn-secondary upload-btn" [class.is-disabled]="!charge || uploadingAvatar">
                          <app-icone nom="camera"></app-icone>
                          <span>{{ uploadingAvatar ? 'Upload...' : 'Photo' }}</span>
                          <input type="file" (change)="onAvatarSelected($event)" [disabled]="!charge || uploadingAvatar" accept="image/*" class="file-hidden" aria-label="Téléverser une photo de profil" />
                        </label>
                      </div>
                    </div>
                  </div>
    
                  <!-- CV PDF -->
                  <div class="cv-field-box">
                    <label class="form-label" for="profile-cvUrl">Curriculum Vitae (PDF)</label>
                    <div class="upload-input-row">
                      <input
                        type="text"
                        id="profile-cvUrl"
                        [(ngModel)]="profile.cvUrl"
                        name="cvUrl"
                        maxlength="500"
                        class="form-input"
                        placeholder="URL du CV ou téléversez un PDF"
                        />
                        <label class="btn-secondary upload-btn" [class.is-disabled]="!charge || uploadingCv">
                          <app-icone nom="file-down"></app-icone>
                          <span>{{ uploadingCv ? 'Upload...' : 'Uploader CV' }}</span>
                          <input type="file" (change)="onCvSelected($event)" [disabled]="!charge || uploadingCv" accept="application/pdf" class="file-hidden" aria-label="Téléverser le CV" />
                        </label>
                      </div>
                      <p class="field-hint">Hébergé et servi via Cloudinary CDN</p>
                    </div>
                  </div>
    
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label" for="profile-fullName">Nom Complet *</label>
                      <input
                        type="text"
                        id="profile-fullName"
                        [(ngModel)]="profile.fullName"
                        name="fullName"
                        maxlength="100"
                        required
                        class="form-input"
                        placeholder="Alexandre Dupont"
                        />
                      </div>
    
                      <div class="form-group">
                        <label class="form-label" for="profile-title">Titre Professionnel / Métier *</label>
                        <input
                          type="text"
                          id="profile-title"
                          [(ngModel)]="profile.title"
                          name="title"
                          maxlength="150"
                          required
                          class="form-input"
                          placeholder="Lead Développeur Full Stack"
                          />
                        </div>
                      </div>
    
                      <div class="form-group">
                        <label class="form-label" for="profile-bio">Bio & Présentation *</label>
                        <textarea
                          id="profile-bio"
                          [(ngModel)]="profile.bio"
                          name="bio"
                          maxlength="5000"
                          required
                          rows="5"
                          class="form-textarea"
                          placeholder="Rédigez votre biographie professionnelle..."
                        ></textarea>
                      </div>
    
                      <div class="form-row">
                        <div class="form-group">
                          <label class="form-label" for="profile-email">Email de Contact *</label>
                          <input
                            type="email"
                            email
                            id="profile-email"
                            [(ngModel)]="profile.email"
                            name="email"
                            maxlength="254"
                            required
                            class="form-input"
                            placeholder="contact@portfolio.com"
                            />
                          </div>
    
                          <div class="form-group">
                            <label class="form-label" for="profile-phone">Numéro de Téléphone</label>
                            <input
                              type="text"
                              id="profile-phone"
                              [(ngModel)]="profile.phone"
                              name="phone"
                              maxlength="30"
                              class="form-input"
                              placeholder="+33 6 12 34 56 78"
                              />
                            </div>
                          </div>
    
                          <div class="form-row">
                            <div class="form-group">
                              <label class="form-label" for="profile-location">Localisation / Ville</label>
                              <input
                                type="text"
                                id="profile-location"
                                [(ngModel)]="profile.location"
                                name="location"
                                maxlength="150"
                                class="form-input"
                                placeholder="Paris, France (Full Remote disponible)"
                                />
                              </div>
    
                              <div class="form-group">
                                <label class="form-label" for="profile-status">Statut Actuel</label>
                                <input
                                  type="text"
                                  id="profile-status"
                                  [(ngModel)]="profile.status"
                                  name="status"
                                  maxlength="150"
                                  class="form-input"
                                  placeholder="Disponible pour nouveaux projets"
                                  />
                                </div>
                              </div>
    
                              <!-- SOCIAL NETWORKS -->
                              <div class="socials-section">
                                <h4 class="section-subheading">Liens Réseaux Sociaux & GitHub</h4>
    
                                <div class="form-row">
                                  <div class="form-group">
                                    <label class="form-label" for="profile-githubUrl"><app-icone nom="github"></app-icone> URL GitHub</label>
                                    <input
                                      type="text"
                                      id="profile-githubUrl"
                                      [(ngModel)]="profile.githubUrl"
                                      name="githubUrl"
                                      maxlength="500"
                                      class="form-input"
                                      placeholder="https://github.com/mon-compte"
                                      />
                                    </div>
    
                                    <div class="form-group">
                                      <label class="form-label" for="profile-linkedinUrl"><app-icone nom="linkedin"></app-icone> URL LinkedIn</label>
                                      <input
                                        type="text"
                                        id="profile-linkedinUrl"
                                        [(ngModel)]="profile.linkedinUrl"
                                        name="linkedinUrl"
                                        maxlength="500"
                                        class="form-input"
                                        placeholder="https://linkedin.com/in/mon-profil"
                                        />
                                      </div>
                                    </div>
    
                                    <div class="form-group">
                                      <label class="form-label" for="profile-twitterUrl"><app-icone nom="logo-x"></app-icone> URL Twitter / X</label>
                                      <input
                                        type="text"
                                        id="profile-twitterUrl"
                                        [(ngModel)]="profile.twitterUrl"
                                        name="twitterUrl"
                                        maxlength="500"
                                        class="form-input"
                                        placeholder="https://twitter.com/mon-compte"
                                        />
                                      </div>
                                    </div>
    
                                    <div class="form-actions">
                                      <button type="submit" [disabled]="saving || !charge" class="btn-primary">
                                        @if (!saving) {
                                          <span><app-icone nom="save"></app-icone> Enregistrer le profil</span>
                                        }
                                        @if (saving) {
                                          <span><app-icone nom="loader-circle"></app-icone> Sauvegarde en cours...</span>
                                        }
                                      </button>
                                    </div>
                                  </fieldset>
                                </form>
                              </div>
                            </div>
    `,
  styles: [`
    .manager-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-heading-row { display: flex; justify-content: space-between; align-items: center; }
    .page-title { font-size: 1.75rem; font-weight: 800; }
    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .profile-form-card { padding: 2rem; }
    .profile-form { display: flex; flex-direction: column; gap: 1.5rem; border: none; margin: 0; padding: 0; min-width: 0; }
    .profile-form:disabled { opacity: 0.6; }
    .load-state { padding: 1rem 1.25rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; color: var(--text-muted); }
    .load-error { color: var(--text-danger); }
    .media-section {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--glass-border);
      @media (max-width: 768px) { grid-template-columns: 1fr; }
    }
    .avatar-field-box { display: flex; gap: 1rem; align-items: center; }
    .avatar-preview-box {
      width: 70px;
      height: 70px;
      border-radius: 0.75rem;
      overflow: hidden;
      border: 2px solid rgba(99, 102, 241, 0.3);
      flex-shrink: 0;
    }
    .avatar-thumb { width: 100%; height: 100%; object-fit: cover; }
    .avatar-inputs { flex: 1; }
    .upload-input-row { display: flex; gap: 0.5rem; }
    .upload-btn { cursor: pointer; position: relative; white-space: nowrap; }
    .upload-btn.is-disabled { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
    .file-hidden { display: none; }
    .cv-field-box { display: flex; flex-direction: column; justify-content: center; }
    .field-hint { margin-top: 0.35rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
    .socials-section {
      padding-top: 1rem;
      border-top: 1px solid var(--glass-border);
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .section-subheading { font-size: 1.05rem; font-weight: 700; }
    .form-actions { display: flex; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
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
