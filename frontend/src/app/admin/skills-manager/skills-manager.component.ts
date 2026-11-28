import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Skill } from '../../core/models/portfolio.models';
import { CATEGORIES_COMPETENCES, categoriesAvecValeur } from '../../core/constants/categories';
import { AdminAlertService } from '../shared/admin-alert.service';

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
          <app-icone nom="plus"></app-icone> Nouvelle Compétence
        </button>
      </div>
    
      @if (loading) {
        <div class="glass-card state-box">
          <app-icone nom="loader-circle"></app-icone> Chargement des compétences...
        </div>
      }
    
      @if (!loading && loadError) {
        <div class="glass-card state-box">
          <p>Impossible de charger les compétences pour le moment.</p>
          <button type="button" (click)="loadSkills()" class="btn-secondary"><app-icone nom="rotate-cw"></app-icone> Réessayer</button>
        </div>
      }
    
      <!-- SKILLS GRID -->
      <div class="skills-manager-grid">
        @for (skill of skills; track skill.id) {
          <div class="skill-admin-card glass-card">
            <div class="card-header">
              <div class="skill-info">
                <span class="skill-name">{{ skill.name }}</span>
                <span class="skill-category">{{ skill.category }}</span>
              </div>
              <div class="card-actions">
                <button type="button" (click)="openEditModal(skill)" class="icon-action-btn edit" title="Modifier" [attr.aria-label]="'Modifier la compétence ' + skill.name">
                  <app-icone nom="square-pen"></app-icone>
                </button>
                <button type="button" (click)="deleteSkill(skill.id!)" class="icon-action-btn delete" title="Supprimer" [attr.aria-label]="'Supprimer la compétence ' + skill.name">
                  <app-icone nom="trash-2"></app-icone>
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
              @if (skill.featured) {
                <span class="badge badge-success">En vedette</span>
              }
              @if (!skill.featured) {
                <span class="badge">Standard</span>
              }
            </div>
          </div>
        }
      </div>
    
      <!-- CREATE / EDIT MODAL -->
      @if (showModal) {
        <div class="modal-backdrop" (click)="closeModal()">
          <div class="modal-card glass-card" (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="skill-modal-title">
            <div class="modal-header">
              <h3 id="skill-modal-title">{{ isEditing ? 'Modifier la compétence' : 'Ajouter une compétence' }}</h3>
              <button type="button" class="close-btn" (click)="closeModal()" aria-label="Fermer"><app-icone nom="x"></app-icone></button>
            </div>
            <form #skillForm="ngForm" (ngSubmit)="saveSkill(skillForm)" class="modal-form">
              <div class="form-group">
                <label class="form-label" for="skill-name">Nom de la technologie / compétence *</label>
                <input
                  type="text"
                  id="skill-name"
                  [(ngModel)]="currentSkill.name"
                  name="name"
                  required
                  maxlength="100"
                  class="form-input"
                  placeholder="Ex: Angular, PostgreSQL, Docker..."
                  />
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label" for="skill-category">Catégorie *</label>
                    <select id="skill-category" [(ngModel)]="currentSkill.category" name="category" required class="form-select">
                      @for (cat of categoriesDisponibles; track $index) {
                        <option [value]="cat">{{ cat }}</option>
                      }
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="skill-level">Niveau de maîtrise ({{ currentSkill.level }}%) *</label>
                    <input
                      type="range"
                      id="skill-level"
                      min="0"
                      max="100"
                      step="1"
                      required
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
      &.edit { color: var(--accent-primary); &:hover { background: var(--accent-primary); color: var(--sur-accent); } }
      &.delete { color: var(--accent-danger); &:hover { background: var(--accent-danger); color: var(--sur-accent); } }
    }
    .progress-section { display: flex; flex-direction: column; gap: 0.35rem; }
    .level-indicator { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); }
    .level-value { color: var(--accent-secondary); font-weight: 700; }
    .progress-bar-bg {
      width: 100%;
      height: 6px;
      background: var(--creux);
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
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
    .state-box { padding: 1.5rem; text-align: center; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
    .range-slider { width: 100%; margin-top: 0.5rem; accent-color: var(--accent-primary); }
    .checkbox-row { margin: 0.25rem 0; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.85rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SkillsManagerComponent implements OnInit {
  skills: Skill[] = [];
  loading = true;
  loadError = false;
  showModal = false;
  isEditing = false;
  saving = false;

  categoriesDisponibles: string[] = [...CATEGORIES_COMPETENCES];

  currentSkill: Skill = this.getBlankSkill();

  constructor(private api: ApiService, private alertService: AdminAlertService) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  // Fermeture de la modale avec la touche Échap
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal) {
      this.closeModal();
    }
  }

  loadSkills(): void {
    this.loading = true;
    this.loadError = false;
    this.api.getSkills().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.skills = res.data;
        }
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.loadError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les compétences.');
      }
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
    this.categoriesDisponibles = [...CATEGORIES_COMPETENCES];
    this.showModal = true;
  }

  openEditModal(skill: Skill): void {
    this.isEditing = true;
    this.currentSkill = { ...skill };
    // Une catégorie inconnue en base reste proposée pour ne pas vider le select
    this.categoriesDisponibles = categoriesAvecValeur(CATEGORIES_COMPETENCES, skill.category);
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveSkill(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.alertService.erreur('Veuillez renseigner le nom et la catégorie de la compétence.');
      return;
    }

    // Le niveau doit être un entier compris entre 0 et 100
    const niveau = Number(this.currentSkill.level);
    if (!Number.isFinite(niveau) || niveau < 0 || niveau > 100) {
      this.alertService.erreur('Le niveau de maîtrise doit être compris entre 0 et 100.');
      return;
    }
    this.currentSkill.level = Math.round(niveau);

    this.saving = true;
    if (this.isEditing && this.currentSkill.id) {
      this.api.updateSkill(this.currentSkill.id, this.currentSkill).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Compétence mise à jour !');
            this.closeModal();
            this.loadSkills();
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
      this.api.createSkill(this.currentSkill).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Compétence ajoutée avec succès !');
            this.closeModal();
            this.loadSkills();
          } else {
            this.alertService.erreur(res.message || 'Erreur lors de l’ajout');
          }
        },
        error: (err) => {
          this.saving = false;
          this.alertService.erreurHttp(err, 'Erreur serveur');
        }
      });
    }
  }

  deleteSkill(id: string): void {
    if (confirm('Supprimer cette compétence ?')) {
      this.api.deleteSkill(id).subscribe({
        next: () => {
          this.alertService.succes('Compétence supprimée avec succès');
          this.loadSkills();
        },
        error: (err) => this.alertService.erreurHttp(err, 'La suppression de la compétence a échoué.')
      });
    }
  }
}
