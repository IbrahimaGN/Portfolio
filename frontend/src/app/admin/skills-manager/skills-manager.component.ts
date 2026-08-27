import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Skill } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-skills-manager',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Gestion des <span class="text-gradient">Compétences</span></h1>
          <p class="page-subtitle">Ajoutez vos compétences, niveaux de maîtrise et classements</p>
        </div>
        <button (click)="openCreateModal()" class="btn-primary">
          <i class="fa-solid fa-plus"></i> Nouvelle Compétence
        </button>
      </div>

      <!-- ALERTS -->
      <div *ngIf="alertMessage" class="alert" [class.alert-success]="isSuccess" [class.alert-danger]="!isSuccess">
        <i [class]="isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <!-- SKILLS GRID -->
      <div class="skills-manager-grid">
        <div *ngFor="let skill of skills" class="skill-admin-card glass-card">
          <div class="card-header">
            <div class="skill-info">
              <span class="skill-name">{{ skill.name }}</span>
              <span class="skill-category">{{ skill.category }}</span>
            </div>
            <div class="card-actions">
              <button (click)="openEditModal(skill)" class="icon-action-btn edit" title="Modifier">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button (click)="deleteSkill(skill.id!)" class="icon-action-btn delete" title="Supprimer">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>

          <div class="progress-section">
            <div class="level-indicator">
              <span>Niveau de maîtrise</span>
              <span class="level-value font-mono">{{ skill.level }}%</span>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" [style.width.%]="skill.level"></div>
            </div>
          </div>

          <div class="card-footer">
            <span *ngIf="skill.featured" class="badge badge-success">En vedette</span>
            <span *ngIf="!skill.featured" class="badge">Standard</span>
          </div>
        </div>
      </div>

      <!-- CREATE / EDIT MODAL -->
      <div *ngIf="showModal" class="modal-backdrop" (click)="closeModal()">
        <div class="modal-card glass-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Modifier la compétence' : 'Ajouter une compétence' }}</h3>
            <button class="close-btn" (click)="closeModal()"><i class="fa-solid fa-xmark"></i></button>
          </div>

          <form (ngSubmit)="saveSkill()" class="modal-form">
            <div class="form-group">
              <label class="form-label">Nom de la technologie / compétence *</label>
              <input 
                type="text" 
                [(ngModel)]="currentSkill.name" 
                name="name" 
                required 
                class="form-input" 
                placeholder="Ex: Angular, PostgreSQL, Docker..." 
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Catégorie *</label>
                <select [(ngModel)]="currentSkill.category" name="category" required class="form-select">
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Database">Database</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Design & UX">Design & UX</option>
                  <option value="Tools">Outils / Méthodes</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Niveau de maîtrise ({{ currentSkill.level }}%) *</label>
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  [(ngModel)]="currentSkill.level" 
                  name="level" 
                  class="range-slider" 
                />
              </div>
            </div>

            <div class="checkbox-row">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="currentSkill.featured" name="featured" />
                <span>Afficher en vedette sur la page d'accueil</span>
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
    .manager-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-heading-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .page-title { font-size: 1.75rem; font-weight: 800; }
    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .skills-manager-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
    .skill-admin-card {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .skill-info {
      display: flex;
      flex-direction: column;
    }
    .skill-name { font-weight: 700; font-size: 1rem; }
    .skill-category { font-size: 0.75rem; color: var(--text-muted); }
    .card-actions { display: flex; gap: 0.35rem; }
    .icon-action-btn {
      width: 1.85rem;
      height: 1.85rem;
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
    .progress-section { display: flex; flex-direction: column; gap: 0.35rem; }
    .level-indicator { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); }
    .level-value { color: var(--accent-secondary); font-weight: 700; }
    .progress-bar-bg {
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 9999px;
      overflow: hidden;
    }
    .progress-bar-fill {
      height: 100%;
      background: var(--gradient-main);
      border-radius: 9999px;
    }
    .card-footer { display: flex; justify-content: flex-end; }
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
    .modal-card { max-width: 500px; width: 100%; padding: 2rem; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .close-btn { background: none; border: none; color: var(--text-muted); font-size: 1.25rem; cursor: pointer; }
    .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .range-slider { width: 100%; margin-top: 0.5rem; accent-color: var(--accent-primary); }
    .checkbox-row { margin: 0.25rem 0; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.85rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
    .alert { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 0.5rem; font-size: 0.85rem; }
    .alert-success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .alert-danger { background: rgba(239, 68, 68, 0.15); color: #f87171; }
  `]
})
export class SkillsManagerComponent implements OnInit {
  skills: Skill[] = [];
  loading = true;
  showModal = false;
  isEditing = false;
  saving = false;
  alertMessage = '';
  isSuccess = true;

  currentSkill: Skill = this.getBlankSkill();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills(): void {
    this.loading = true;
    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.skills = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  getBlankSkill(): Skill {
    return {
      name: '',
      category: 'Frontend',
      level: 80,
      featured: false
    };
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.currentSkill = this.getBlankSkill();
    this.showModal = true;
  }

  openEditModal(skill: Skill): void {
    this.isEditing = true;
    this.currentSkill = { ...skill };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveSkill(): void {
    this.saving = true;
    if (this.isEditing && this.currentSkill.id) {
      this.api.updateSkill(this.currentSkill.id, this.currentSkill).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Compétence mise à jour !', true);
            this.closeModal();
            this.loadSkills();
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
      this.api.createSkill(this.currentSkill).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Compétence ajoutée avec succès !', true);
            this.closeModal();
            this.loadSkills();
          } else {
            this.showAlert(res.message || 'Erreur lors de l’ajout', false);
          }
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Erreur serveur', false);
        }
      });
    }
  }

  deleteSkill(id: string): void {
    if (confirm('Supprimer cette compétence ?')) {
      this.api.deleteSkill(id).subscribe({
        next: () => {
          this.showAlert('Compétence supprimée avec succès', true);
          this.loadSkills();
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
