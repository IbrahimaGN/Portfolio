import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Project } from '../../core/models/portfolio.models';
import { CATEGORIES_PROJETS, categoriesAvecValeur } from '../../core/constants/categories';
import { AdminAlertService } from '../shared/admin-alert.service';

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
          <app-icone nom="plus"></app-icone> Nouveau Projet
        </button>
      </div>
    
      <!-- PROJECTS LIST -->
      <div class="glass-card table-container">
        @if (loading) {
          <div class="loading-state">
            <app-icone nom="loader-circle"></app-icone> Chargement des projets...
          </div>
        }
    
        @if (!loading && loadError) {
          <div class="empty-state">
            <p>Impossible de charger les projets pour le moment.</p>
            <button type="button" (click)="loadProjects()" class="btn-secondary"><app-icone nom="rotate-cw"></app-icone> Réessayer</button>
          </div>
        }
    
        @if (!loading && !loadError && projects.length === 0) {
          <div class="empty-state">
            <p>Aucun projet enregistré pour l'instant. Cliquez sur "Nouveau Projet" pour en créer un.</p>
          </div>
        }
    
        @if (!loading && projects.length > 0) {
          <table class="custom-table">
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
              @for (project of projects; track project.id) {
                <tr>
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
                        @for (tag of project.tags.slice(0, 3); track $index) {
                          <span class="mini-tag">{{ tag }}</span>
                        }
                        @if (project.tags.length > 3) {
                          <span class="mini-tag">+{{ project.tags.length - 3 }}</span>
                        }
                      </div>
                    </td>
                    <td>
                      @if (project.featured) {
                        <span class="badge badge-success">Oui</span>
                      }
                      @if (!project.featured) {
                        <span class="badge">Non</span>
                      }
                    </td>
                    <td>
                      <div class="action-buttons-cell">
                        <button type="button" (click)="openEditModal(project)" class="icon-action-btn edit" title="Modifier" [attr.aria-label]="'Modifier le projet ' + project.title">
                          <app-icone nom="square-pen"></app-icone>
                        </button>
                        <button type="button" (click)="deleteProject(project.id!)" class="icon-action-btn delete" title="Supprimer" [attr.aria-label]="'Supprimer le projet ' + project.title">
                          <app-icone nom="trash-2"></app-icone>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
    
        <!-- CREATE / EDIT MODAL -->
        @if (showModal) {
          <div class="modal-backdrop" (click)="closeModal()">
            <div class="modal-card glass-card" (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
              <div class="modal-header">
                <h3 id="project-modal-title">{{ isEditing ? 'Modifier le projet' : 'Créer un nouveau projet' }}</h3>
                <button type="button" class="close-btn" (click)="closeModal()" aria-label="Fermer"><app-icone nom="x"></app-icone></button>
              </div>
              <form #projectForm="ngForm" (ngSubmit)="saveProject(projectForm)" class="modal-form">
                <div class="form-group">
                  <label class="form-label" for="project-title">Titre du projet *</label>
                  <input
                    type="text"
                    id="project-title"
                    [(ngModel)]="currentProject.title"
                    name="title"
                    required
                    maxlength="200"
                    class="form-input"
                    placeholder="Ex: SaaS Analytics Dashboard"
                    />
                    <!-- Le slug est régénéré par le backend à partir du titre : simple information -->
                    <span class="field-hint">
                      Slug URL généré automatiquement à partir du titre@if (isEditing && currentProject.slug) {
                      <span> (actuel : <code>{{ currentProject.slug }}</code>)</span>
                      }.
                    </span>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label" for="project-category">Catégorie *</label>
                      <select id="project-category" [(ngModel)]="currentProject.category" name="category" required class="form-select">
                        @for (cat of categoriesDisponibles; track $index) {
                          <option [value]="cat">{{ cat }}</option>
                        }
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="project-tags">Tags / Technologies (séparés par virgules)</label>
                      <input
                        type="text"
                        id="project-tags"
                        maxlength="500"
                        [ngModel]="tagsString"
                        (ngModelChange)="onTagsChange($event)"
                        name="tagsString"
                        class="form-input"
                        placeholder="Angular, Node.js, Docker, Tailwind"
                        />
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="project-summary">Résumé court *</label>
                      <input
                        type="text"
                        id="project-summary"
                        [(ngModel)]="currentProject.summary"
                        name="summary"
                        required
                        maxlength="300"
                        class="form-input"
                        placeholder="Brève description de 1 à 2 phrases pour les cartes"
                        />
                      </div>
                      <div class="form-group">
                        <label class="form-label" for="project-description">Description complète</label>
                        <textarea
                          id="project-description"
                          [(ngModel)]="currentProject.description"
                          name="description"
                          maxlength="5000"
                          rows="4"
                          class="form-textarea"
                          placeholder="Détails du projet, défis rencontrés, solutions apportées..."
                        ></textarea>
                      </div>
                      <!-- IMAGE UPLOAD / URL -->
                      <div class="form-group">
                        <label class="form-label" for="project-coverImage">Image de couverture</label>
                        <div class="image-upload-row">
                          <input
                            type="text"
                            id="project-coverImage"
                            [(ngModel)]="currentProject.coverImage"
                            name="coverImage"
                            maxlength="500"
                            class="form-input"
                            placeholder="URL d'image ou téléversez ci-contre"
                            />
                            <label class="btn-secondary upload-label">
                              <app-icone nom="cloud-upload"></app-icone>
                              <span>{{ uploadingImage ? 'Upload...' : 'Téléverser' }}</span>
                              <input type="file" (change)="onFileSelected($event)" [disabled]="uploadingImage" accept="image/*" class="file-input-hidden" aria-label="Téléverser une image de couverture" />
                            </label>
                          </div>
                          @if (currentProject.coverImage) {
                            <div class="image-preview-box">
                              <img [src]="currentProject.coverImage" alt="Preview" class="preview-img" />
                            </div>
                          }
                        </div>
                        <div class="form-row">
                          <div class="form-group">
                            <label class="form-label" for="project-demoUrl">Lien Démo Live</label>
                            <input
                              type="text"
                              id="project-demoUrl"
                              [(ngModel)]="currentProject.demoUrl"
                              name="demoUrl"
                              maxlength="500"
                              class="form-input"
                              placeholder="https://mon-projet-demo.com"
                              />
                            </div>
                            <div class="form-group">
                              <label class="form-label" for="project-githubUrl">Lien GitHub</label>
                              <input
                                type="text"
                                id="project-githubUrl"
                                [(ngModel)]="currentProject.githubUrl"
                                name="githubUrl"
                                maxlength="500"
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
                                @if (!saving) {
                                  <span><app-icone nom="check"></app-icone> Enregistrer</span>
                                }
                                @if (saving) {
                                  <span><app-icone nom="loader-circle"></app-icone> Sauvegarde...</span>
                                }
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    }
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
      &.edit { color: var(--accent-primary); &:hover { background: var(--accent-primary); color: var(--sur-accent); } }
      &.delete { color: var(--accent-danger); &:hover { background: var(--accent-danger); color: var(--sur-accent); } }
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
    .loading-state, .empty-state { text-align: center; padding: 2rem; color: var(--text-muted); }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProjectsManagerComponent implements OnInit {
  projects: Project[] = [];
  loading = true;
  loadError = false;
  showModal = false;
  isEditing = false;
  saving = false;
  uploadingImage = false;

  categoriesDisponibles: string[] = [...CATEGORIES_PROJETS];

  tagsString = '';
  currentProject: Project = this.getBlankProject();

  constructor(private api: ApiService, private alertService: AdminAlertService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  // Fermeture de la modale avec la touche Échap
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal) {
      this.closeModal();
    }
  }

  loadProjects(): void {
    this.loading = true;
    this.loadError = false;
    this.api.getProjects().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.projects = res.data;
        }
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.loadError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les projets.');
      }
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

  onTagsChange(tagsStr: string): void {
    this.tagsString = tagsStr;
    this.currentProject.tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.currentProject = this.getBlankProject();
    this.categoriesDisponibles = [...CATEGORIES_PROJETS];
    this.tagsString = '';
    this.showModal = true;
  }

  openEditModal(project: Project): void {
    this.isEditing = true;
    this.currentProject = { ...project };
    // Une catégorie inconnue en base reste proposée pour ne pas vider le select
    this.categoriesDisponibles = categoriesAvecValeur(CATEGORIES_PROJETS, project.category);
    this.tagsString = (project.tags || []).join(', ');
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    event.target.value = '';
    if (file) {
      this.uploadingImage = true;
      this.api.uploadFile(file).subscribe({
        next: (res) => {
          this.uploadingImage = false;
          if (res.success && res.url) {
            this.currentProject.coverImage = res.url;
          } else {
            this.alertService.erreur(res.message || 'Le téléversement de l’image a échoué.');
          }
        },
        error: (err) => {
          this.uploadingImage = false;
          this.alertService.erreurHttp(err, 'Le téléversement de l’image a échoué.');
        }
      });
    }
  }

  saveProject(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.alertService.erreur('Veuillez remplir les champs obligatoires (*) : titre, catégorie et résumé.');
      return;
    }

    this.saving = true;
    if (this.isEditing && this.currentProject.id) {
      this.api.updateProject(this.currentProject.id, this.currentProject).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Projet mis à jour avec succès');
            this.closeModal();
            this.loadProjects();
          } else {
            this.alertService.erreur(res.message || 'Erreur lors de la mise à jour');
          }
        },
        error: (err) => {
          this.saving = false;
          this.alertService.erreurHttp(err, 'Erreur serveur');
        }
      });
    } else {
      this.api.createProject(this.currentProject).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Projet créé avec succès !');
            this.closeModal();
            this.loadProjects();
          } else {
            this.alertService.erreur(res.message || 'Erreur lors de la création');
          }
        },
        error: (err) => {
          this.saving = false;
          this.alertService.erreurHttp(err, 'Erreur serveur');
        }
      });
    }
  }

  deleteProject(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce projet ?')) {
      this.api.deleteProject(id).subscribe({
        next: () => {
          this.alertService.succes('Projet supprimé avec succès');
          this.loadProjects();
        },
        error: (err) => this.alertService.erreurHttp(err, 'La suppression du projet a échoué.')
      });
    }
  }
}
