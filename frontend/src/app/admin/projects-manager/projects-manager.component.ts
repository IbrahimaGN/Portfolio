import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Project } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-projects-manager',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Gestion des <span class="text-gradient">Projets</span></h1>
          <p class="page-subtitle">Ajoutez, modifiez et organisez vos réalisations</p>
        </div>
        <button (click)="openCreateModal()" class="btn-primary">
          <i class="fa-solid fa-plus"></i> Nouveau Projet
        </button>
      </div>

      <!-- SUCCESS / ERROR ALERTS -->
      <div *ngIf="alertMessage" class="alert" [class.alert-success]="isSuccess" [class.alert-danger]="!isSuccess">
        <i [class]="isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <!-- PROJECTS LIST -->
      <div class="glass-card table-container">
        <div *ngIf="loading" class="loading-state">
          <i class="fa-solid fa-spinner fa-spin"></i> Chargement des projets...
        </div>

        <div *ngIf="!loading && projects.length === 0" class="empty-state">
          <p>Aucun projet enregistré pour l'instant. Cliquez sur "Nouveau Projet" pour en créer un.</p>
        </div>

        <table *ngIf="!loading && projects.length > 0" class="custom-table">
          <thead>
            <tr>
              <th>Aperçu</th>
              <th>Titre & Catégorie</th>
              <th>Tags</th>
              <th>En Vedette</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let project of projects">
              <td class="thumb-cell">
                <img 
                  [src]="project.coverImage || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&auto=format&fit=crop&q=80'" 
                  alt="Thumbnail" 
                  class="project-thumb"
                />
              </td>
              <td>
                <div class="title-cell">
                  <span class="project-table-title">{{ project.title }}</span>
                  <span class="project-table-cat">{{ project.category }}</span>
                </div>
              </td>
              <td>
                <div class="tags-row">
                  <span *ngFor="let tag of project.tags.slice(0, 3)" class="mini-tag">{{ tag }}</span>
                  <span *ngIf="project.tags.length > 3" class="mini-tag">+{{ project.tags.length - 3 }}</span>
                </div>
              </td>
              <td>
                <span *ngIf="project.featured" class="badge badge-success">Oui</span>
                <span *ngIf="!project.featured" class="badge">Non</span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button (click)="openEditModal(project)" class="icon-action-btn edit" title="Modifier">
                    <i class="fa-solid fa-pen-to-square"></i>
                  </button>
                  <button (click)="deleteProject(project.id!)" class="icon-action-btn delete" title="Supprimer">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- CREATE / EDIT MODAL -->
      <div *ngIf="showModal" class="modal-backdrop" (click)="closeModal()">
        <div class="modal-card glass-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Modifier le projet' : 'Créer un nouveau projet' }}</h3>
            <button class="close-btn" (click)="closeModal()"><i class="fa-solid fa-xmark"></i></button>
          </div>

          <form (ngSubmit)="saveProject()" class="modal-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Titre du projet *</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentProject.title" 
                  (input)="onTitleChange()" 
                  name="title" 
                  required 
                  class="form-input" 
                  placeholder="Ex: SaaS Analytics Dashboard" 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Slug URL (unique) *</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentProject.slug" 
                  name="slug" 
                  required 
                  class="form-input" 
                  placeholder="saas-analytics-dashboard" 
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Catégorie *</label>
                <select [(ngModel)]="currentProject.category" name="category" required class="form-select">
                  <option value="Web">Web Application</option>
                  <option value="Fullstack">Fullstack</option>
                  <option value="Mobile">Mobile App</option>
                  <option value="DevOps">DevOps / Cloud</option>
                  <option value="IA / Backend">IA / Backend</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Tags / Technologies (séparés par virgules)</label>
                <input 
                  type="text" 
                  [ngModel]="tagsString" 
                  (ngModelChange)="onTagsChange($event)" 
                  name="tagsString" 
                  class="form-input" 
                  placeholder="Angular, Node.js, Docker, Tailwind" 
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Résumé court *</label>
              <input 
                type="text" 
                [(ngModel)]="currentProject.summary" 
                name="summary" 
                required 
                class="form-input" 
                placeholder="Brève description de 1 à 2 phrases pour les cartes" 
              />
            </div>

            <div class="form-group">
              <label class="form-label">Description complète</label>
              <textarea 
                [(ngModel)]="currentProject.description" 
                name="description" 
                rows="4" 
                class="form-textarea" 
                placeholder="Détails du projet, défis rencontrés, solutions apportées..."
              ></textarea>
            </div>

            <!-- IMAGE UPLOAD / URL -->
            <div class="form-group">
              <label class="form-label">Image de couverture</label>
              <div class="image-upload-row">
                <input 
                  type="text" 
                  [(ngModel)]="currentProject.coverImage" 
                  name="coverImage" 
                  class="form-input" 
                  placeholder="URL d'image ou téléversez ci-contre" 
                />
                <label class="btn-secondary upload-label">
                  <i class="fa-solid fa-cloud-arrow-up"></i>
                  <span>{{ uploadingImage ? 'Upload...' : 'Téléverser' }}</span>
                  <input type="file" (change)="onFileSelected($event)" accept="image/*" class="file-input-hidden" />
                </label>
              </div>
              <div *ngIf="currentProject.coverImage" class="image-preview-box">
                <img [src]="currentProject.coverImage" alt="Preview" class="preview-img" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Lien Démo Live</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentProject.demoUrl" 
                  name="demoUrl" 
                  class="form-input" 
                  placeholder="https://mon-projet-demo.com" 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Lien GitHub</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentProject.githubUrl" 
                  name="githubUrl" 
                  class="form-input" 
                  placeholder="https://github.com/mon-compte/projet" 
                />
              </div>
            </div>

            <div class="checkbox-row">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="currentProject.featured" name="featured" />
                <span>Mettre en avant sur la page d'accueil (Featured)</span>
              </label>
            </div>

            <div class="modal-actions">
              <button type="button" (click)="closeModal()" class="btn-secondary">Annuler</button>
              <button type="submit" [disabled]="saving" class="btn-primary">
                <span *ngIf="!saving"><i class="fa-solid fa-check"></i> Enregistrer</span>
                <span *ngIf="saving"><i class="fa-solid fa-spinner fa-spin"></i> Sauvegarde...</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .manager-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .page-heading-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .page-title { font-size: 1.75rem; font-weight: 800; }
    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .table-container { padding: 1rem; overflow-x: auto; }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.9rem;
      th {
        padding: 0.75rem 1rem;
        color: var(--text-muted);
        font-weight: 600;
        border-bottom: 1px solid var(--glass-border);
      }
      td {
        padding: 1rem;
        border-bottom: 1px solid var(--glass-border);
        vertical-align: middle;
      }
    }
    .thumb-cell { width: 70px; }
    .project-thumb {
      width: 60px;
      height: 40px;
      object-fit: cover;
      border-radius: 0.375rem;
    }
    .title-cell {
      display: flex;
      flex-direction: column;
    }
    .project-table-title { font-weight: 700; color: var(--text-primary); }
    .project-table-cat { font-size: 0.75rem; color: var(--text-muted); }
    .tags-row { display: flex; flex-wrap: wrap; gap: 0.25rem; }
    .mini-tag {
      font-size: 0.7rem;
      background: rgba(99, 102, 241, 0.1);
      color: var(--accent-primary);
      padding: 0.15rem 0.4rem;
      border-radius: 0.25rem;
    }
    .action-buttons-cell { display: flex; gap: 0.5rem; }
    .icon-action-btn {
      width: 2rem;
      height: 2rem;
      border-radius: 0.375rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border: 1px solid var(--glass-border);
      background: var(--bg-tertiary);
      transition: all 0.2s;
      &.edit { color: var(--accent-primary); &:hover { background: var(--accent-primary); color: #fff; } }
      &.delete { color: var(--accent-danger); &:hover { background: var(--accent-danger); color: #fff; } }
    }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .modal-card {
      max-width: 700px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 2rem;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      h3 { font-size: 1.3rem; font-weight: 700; }
    }
    .close-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 1.25rem;
      cursor: pointer;
    }
    .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
    .image-upload-row { display: flex; gap: 0.5rem; }
    .upload-label { cursor: pointer; position: relative; white-space: nowrap; }
    .file-input-hidden { display: none; }
    .image-preview-box {
      margin-top: 0.5rem;
      height: 100px;
      border-radius: 0.5rem;
      overflow: hidden;
      border: 1px solid var(--glass-border);
    }
    .preview-img { width: 100%; height: 100%; object-fit: cover; }
    .checkbox-row { margin: 0.5rem 0; }
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid var(--glass-border);
    }
    .alert {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      font-size: 0.85rem;
    }
    .alert-success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .alert-danger { background: rgba(239, 68, 68, 0.15); color: #f87171; }
    .loading-state, .empty-state { text-align: center; padding: 2rem; color: var(--text-muted); }
  `]
})
export class ProjectsManagerComponent implements OnInit {
  projects: Project[] = [];
  loading = true;
  showModal = false;
  isEditing = false;
  saving = false;
  uploadingImage = false;
  alertMessage = '';
  isSuccess = true;

  tagsString = '';
  currentProject: Project = this.getBlankProject();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.projects = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  getBlankProject(): Project {
    return {
      title: '',
      slug: '',
      category: 'Web',
      summary: '',
      description: '',
      coverImage: '',
      demoUrl: '',
      githubUrl: '',
      featured: false,
      tags: []
    };
  }

  onTitleChange(): void {
    if (!this.isEditing) {
      this.currentProject.slug = this.currentProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }
  }

  onTagsChange(tagsStr: string): void {
    this.tagsString = tagsStr;
    this.currentProject.tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.currentProject = this.getBlankProject();
    this.tagsString = '';
    this.showModal = true;
  }

  openEditModal(project: Project): void {
    this.isEditing = true;
    this.currentProject = { ...project };
    this.tagsString = (project.tags || []).join(', ');
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.uploadingImage = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingImage = false;
          if (res.success && res.url) {
            this.currentProject.coverImage = res.url;
          }
        },
        error: () => {
          this.uploadingImage = false;
        }
      });
    }
  }

  saveProject(): void {
    this.saving = true;
    if (this.isEditing && this.currentProject.id) {
      this.api.updateProject(this.currentProject.id, this.currentProject).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Projet mis à jour avec succès', true);
            this.closeModal();
            this.loadProjects();
          } else {
            this.showAlert(res.message || 'Erreur lors de la mise à jour', false);
          }
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Erreur serveur', false);
        }
      });
    } else {
      this.api.createProject(this.currentProject).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Projet créé avec succès !', true);
            this.closeModal();
            this.loadProjects();
          } else {
            this.showAlert(res.message || 'Erreur lors de la création', false);
          }
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Erreur serveur', false);
        }
      });
    }
  }

  deleteProject(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce projet ?')) {
      this.api.deleteProject(id).subscribe({
        next: () => {
          this.showAlert('Projet supprimé avec succès', true);
          this.loadProjects();
        }
      });
    }
  }

  private showAlert(msg: string, success: boolean): void {
    this.alertMessage = msg;
    this.isSuccess = success;
    setTimeout(() => this.alertMessage = '', 4000);
  }
}
