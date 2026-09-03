import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';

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

      <!-- ALERTS -->
      <div *ngIf="alertMessage" class="alert" [class.alert-success]="isSuccess" [class.alert-danger]="!isSuccess">
        <i [class]="isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <div class="glass-card profile-form-card">
        <form (ngSubmit)="saveProfile()" class="profile-form">
          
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
                <label class="form-label">Photo de profil / Avatar</label>
                <div class="upload-input-row">
                  <input 
                    type="text" 
                    [(ngModel)]="profile.avatarUrl" 
                    name="avatarUrl" 
                    class="form-input" 
                    placeholder="URL ou téléversez ci-contre" 
                  />
                  <label class="btn-secondary upload-btn">
                    <i class="fa-solid fa-camera"></i>
                    <span>{{ uploadingAvatar ? 'Upload...' : 'Photo' }}</span>
                    <input type="file" (change)="onAvatarSelected($event)" accept="image/*" class="file-hidden" />
                  </label>
                </div>
              </div>
            </div>

            <!-- CV PDF -->
            <div class="cv-field-box">
              <label class="form-label">Curriculum Vitae (PDF)</label>
              <div class="upload-input-row">
                <input 
                  type="text" 
                  [(ngModel)]="profile.cvUrl" 
                  name="cvUrl" 
                  class="form-input" 
                  placeholder="URL du CV ou téléversez un PDF" 
                />
                <label class="btn-secondary upload-btn">
                  <i class="fa-solid fa-file-pdf"></i>
                  <span>{{ uploadingCv ? 'Upload...' : 'Uploader CV' }}</span>
                  <input type="file" (change)="onCvSelected($event)" accept="application/pdf,image/*" class="file-hidden" />
                </label>
              </div>
              <p class="field-hint">Hébergé et servi via Cloudinary CDN</p>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nom Complet *</label>
              <input 
                type="text" 
                [(ngModel)]="profile.fullName" 
                name="fullName" 
                required 
                class="form-input" 
                placeholder="Alexandre Dupont" 
              />
            </div>

            <div class="form-group">
              <label class="form-label">Titre Professionnel / Métier *</label>
              <input 
                type="text" 
                [(ngModel)]="profile.title" 
                name="title" 
                required 
                class="form-input" 
                placeholder="Lead Développeur Full Stack" 
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Bio & Présentation *</label>
            <textarea 
              [(ngModel)]="profile.bio" 
              name="bio" 
              required 
              rows="5" 
              class="form-textarea" 
              placeholder="Rédigez votre biographie professionnelle..."
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Email de Contact *</label>
              <input 
                type="email" 
                [(ngModel)]="profile.email" 
                name="email" 
                required 
                class="form-input" 
                placeholder="contact@portfolio.com" 
              />
            </div>

            <div class="form-group">
              <label class="form-label">Numéro de Téléphone</label>
              <input 
                type="text" 
                [(ngModel)]="profile.phone" 
                name="phone" 
                class="form-input" 
                placeholder="+33 6 12 34 56 78" 
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Localisation / Ville</label>
              <input 
                type="text" 
                [(ngModel)]="profile.location" 
                name="location" 
                class="form-input" 
                placeholder="Paris, France (Full Remote disponible)" 
              />
            </div>

            <div class="form-group">
              <label class="form-label">Statut Actuel</label>
              <input 
                type="text" 
                [(ngModel)]="profile.status" 
                name="status" 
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
                <label class="form-label"><i class="fa-brands fa-github"></i> URL GitHub</label>
                <input 
                  type="text" 
                  [(ngModel)]="profile.githubUrl" 
                  name="githubUrl" 
                  class="form-input" 
                  placeholder="https://github.com/mon-compte" 
                />
              </div>

              <div class="form-group">
                <label class="form-label"><i class="fa-brands fa-linkedin"></i> URL LinkedIn</label>
                <input 
                  type="text" 
                  [(ngModel)]="profile.linkedinUrl" 
                  name="linkedinUrl" 
                  class="form-input" 
                  placeholder="https://linkedin.com/in/mon-profil" 
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label"><i class="fa-brands fa-x-twitter"></i> URL Twitter / X</label>
              <input 
                type="text" 
                [(ngModel)]="profile.twitterUrl" 
                name="twitterUrl" 
                class="form-input" 
                placeholder="https://twitter.com/mon-compte" 
              />
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="saving" class="btn-primary">
              <span *ngIf="!saving"><i class="fa-solid fa-floppy-disk"></i> Enregistrer le profil</span>
              <span *ngIf="saving"><i class="fa-solid fa-spinner fa-spin"></i> Sauvegarde en cours...</span>
            </button>
          </div>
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
    .profile-form { display: flex; flex-direction: column; gap: 1.5rem; }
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
    .file-hidden { display: none; }
    .cv-field-box { display: flex; flex-direction: column; justify-content: center; }
    .field-hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem; }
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
    .alert { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 0.5rem; font-size: 0.85rem; }
    .alert-success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .alert-danger { background: rgba(239, 68, 68, 0.15); color: #f87171; }
  `]
})
export class ProfileManagerComponent implements OnInit {
  profile: Profile = {
    fullName: '',
    title: '',
    bio: '',
    email: ''
  };

  saving = false;
  uploadingAvatar = false;
  uploadingCv = false;
  alertMessage = '';
  isSuccess = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.api.getProfile().subscribe(res => {
      if (res.success && res.data) {
        this.profile = { ...res.data };
      }
    });
  }

  onAvatarSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.uploadingAvatar = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingAvatar = false;
          if (res.success && res.url) {
            this.profile.avatarUrl = res.url;
            this.persistUploadedUrl('avatarUrl', res.url, 'Avatar téléversé avec succès');
          }
        },
        error: () => this.uploadingAvatar = false
      });
    }
  }

  onCvSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.uploadingCv = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingCv = false;
          if (res.success && res.url) {
            this.profile.cvUrl = res.url;
            this.persistUploadedUrl('cvUrl', res.url, 'CV téléversé avec succès');
          }
        },
        error: () => this.uploadingCv = false
      });
    }
  }

  private persistUploadedUrl(field: 'avatarUrl' | 'cvUrl', url: string, successMessage: string): void {
    this.api.updateProfile({ ...this.profile, [field]: url }).subscribe({
      next: (res) => {
        if (res.success) {
          this.profile = { ...this.profile, ...(res.data || {}), [field]: url };
          this.showAlert(successMessage, true);
        } else {
          this.showAlert(res.message || 'Le fichier a été téléversé, mais le profil n’a pas été enregistré.', false);
        }
      },
      error: () => this.showAlert('Le fichier a été téléversé, mais le profil n’a pas été enregistré.', false)
    });
  }

  saveProfile(): void {
    this.saving = true;
    this.api.updateProfile(this.profile).subscribe({
      next: (res) => {
        this.saving = false;
        if (res.success) {
          this.showAlert('Profil enregistré avec succès !', true);
        } else {
          this.showAlert(res.message || 'Erreur lors de la sauvegarde', false);
        }
      },
      error: (err) => {
        this.saving = false;
        this.showAlert(err.error?.message || 'Erreur serveur', false);
      }
    });
  }

  private showAlert(msg: string, success: boolean): void {
    this.alertMessage = msg;
    this.isSuccess = success;
    setTimeout(() => this.alertMessage = '', 4000);
  }
}
