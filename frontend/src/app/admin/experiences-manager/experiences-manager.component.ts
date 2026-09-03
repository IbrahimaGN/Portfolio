import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Experience } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-experiences-manager',
  template: `
    <div class="manager-page animate-fade-in">
      <div class="page-heading-row">
        <div>
          <h1 class="page-title">Gestion des <span class="text-gradient">Expériences & Formations</span></h1>
          <p class="page-subtitle">Gérez et réorganisez facilement l'ordre d'affichage de votre parcours</p>
        </div>
        <button (click)="openCreateModal()" class="btn-primary">
          <i class="fa-solid fa-plus"></i> Nouvelle Entrée
        </button>
      </div>

      <!-- ALERTS -->
      <div *ngIf="alertMessage" class="alert" [class.alert-success]="isSuccess" [class.alert-danger]="!isSuccess">
        <i [class]="isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <!-- REORDER TIP & FILTER TABS -->
      <div class="filter-and-tip-row glass-card">
        <div class="filter-tabs">
          <button 
            (click)="currentFilter = 'all'" 
            class="tab-btn" 
            [class.active]="currentFilter === 'all'"
          >
            Tous ({{ experiences.length }})
          </button>
          <button 
            (click)="currentFilter = 'work'" 
            class="tab-btn" 
            [class.active]="currentFilter === 'work'"
          >
            Expériences Pro ({{ workCount }})
          </button>
          <button 
            (click)="currentFilter = 'education'" 
            class="tab-btn" 
            [class.active]="currentFilter === 'education'"
          >
            Formations & Diplômes ({{ eduCount }})
          </button>
        </div>

        <div class="reorder-tip">
          <i class="fa-solid fa-arrows-up-down text-gradient"></i>
          <span>Utilisez les boutons <strong>▲ / ▼</strong> pour réordonner instantanément vos éléments</span>
        </div>
      </div>

      <!-- EXPERIENCES LIST -->
      <div class="experiences-list">
        <div *ngFor="let exp of filteredExperiences; let i = index" class="exp-admin-card glass-card">
          <div class="exp-order-badge">
            <span class="order-number font-mono">#{{ i + 1 }}</span>
            <div class="order-arrows">
              <button 
                (click)="moveUp(i)" 
                [disabled]="i === 0 || reordering" 
                class="arrow-btn" 
                title="Monter d'un rang"
              >
                <i class="fa-solid fa-chevron-up"></i>
              </button>
              <button 
                (click)="moveDown(i)" 
                [disabled]="i === filteredExperiences.length - 1 || reordering" 
                class="arrow-btn" 
                title="Descendre d'un rang"
              >
                <i class="fa-solid fa-chevron-down"></i>
              </button>
            </div>
          </div>

          <div class="exp-content">
            <div class="exp-header-row">
              <div>
                <span class="exp-dates font-mono">{{ exp.startDate }} — {{ exp.current ? 'Présent' : exp.endDate }}</span>
                <h3 class="exp-role">{{ exp.role }}</h3>
                <h4 class="exp-company text-gradient">
                  {{ exp.company }} 
                  <span class="badge-type">({{ exp.type }})</span>
                </h4>
              </div>
              <div class="exp-actions">
                <button (click)="openEditModal(exp)" class="icon-action-btn edit" title="Modifier">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button (click)="deleteExperience(exp.id!)" class="icon-action-btn delete" title="Supprimer">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>

            <p class="exp-desc">{{ exp.description }}</p>

            <div class="exp-footer">
              <div class="skills-tags-row">
                <span *ngFor="let skill of exp.skills" class="mini-tag">{{ skill }}</span>
              </div>
              <span *ngIf="exp.current" class="badge badge-success">● En cours</span>
            </div>
          </div>
        </div>
      </div>

      <!-- CREATE / EDIT MODAL -->
      <div *ngIf="showModal" class="modal-backdrop" (click)="closeModal()">
        <div class="modal-card glass-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Modifier l\'expérience' : 'Ajouter une expérience ou formation' }}</h3>
            <button class="close-btn" (click)="closeModal()"><i class="fa-solid fa-xmark"></i></button>
          </div>

          <form (ngSubmit)="saveExperience()" class="modal-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Poste / Rôle / Diplôme *</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentExp.role" 
                  name="role" 
                  required 
                  class="form-input" 
                  placeholder="Ex: Data Analyst / Décisionnel & BI" 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Entreprise / Institution *</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentExp.company" 
                  name="company" 
                  required 
                  class="form-input" 
                  placeholder="Ex: SONATEL – DEC ou ESP 221" 
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Type d'expérience *</label>
                <select [(ngModel)]="currentExp.type" name="type" required class="form-select">
                  <option value="Full-time">CDI / Temps plein</option>
                  <option value="Freelance">Freelance / Prestation</option>
                  <option value="Internship">Stage / Alternance</option>
                  <option value="Education">Formation / Diplôme</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Localisation</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentExp.location" 
                  name="location" 
                  class="form-input" 
                  placeholder="Ex: Dakar, Sénégal" 
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Date de début *</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentExp.startDate" 
                  name="startDate" 
                  required 
                  class="form-input" 
                  placeholder="Ex: Juillet 2025 ou 2025" 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Date de fin</label>
                <input 
                  type="text" 
                  [(ngModel)]="currentExp.endDate" 
                  [disabled]="currentExp.current || false" 
                  name="endDate" 
                  class="form-input" 
                  placeholder="Ex: 2026 (ou vide si en cours)" 
                />
              </div>
            </div>

            <div class="checkbox-row">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="currentExp.current" name="current" />
                <span>Poste actuel / Formation en cours</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label">Description des responsabilités et réalisations *</label>
              <textarea 
                [(ngModel)]="currentExp.description" 
                name="description" 
                required 
                rows="4" 
                class="form-textarea" 
                placeholder="Détaillez vos missions, outils et indicateurs..."
              ></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Compétences clés (séparées par virgules)</label>
              <input 
                type="text" 
                [ngModel]="skillsString" 
                (ngModelChange)="onSkillsChange($event)" 
                name="skillsString" 
                class="form-input" 
                placeholder="Power BI, DAX, SQL, Python, ETL" 
              />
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

    .filter-and-tip-row {
      padding: 0.85rem 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .filter-tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tab-btn {
      padding: 0.4rem 0.85rem;
      border-radius: 0.5rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--glass-border);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:hover { color: var(--text-primary); border-color: var(--accent-primary); }
      &.active {
        background: var(--gradient-main);
        color: #ffffff;
        border-color: transparent;
      }
    }

    .reorder-tip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.825rem;
      color: var(--text-secondary);
    }

    .experiences-list { display: flex; flex-direction: column; gap: 1.25rem; }
    
    .exp-admin-card {
      padding: 1.25rem 1.5rem;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 1.25rem;
      align-items: center;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        border-color: rgba(99, 102, 241, 0.4);
      }

      @media (max-width: 580px) {
        grid-template-columns: 1fr;
        padding: 1rem;
        gap: 0.85rem;
      }
    }

    .exp-order-badge {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: var(--bg-tertiary);
      border: 1px solid var(--glass-border);
      border-radius: 0.75rem;
      padding: 0.5rem 0.6rem;
      gap: 0.25rem;

      @media (max-width: 580px) {
        flex-direction: row;
        justify-content: space-between;
        width: 100%;
        padding: 0.4rem 0.75rem;
      }
    }

    .order-number {
      font-weight: 800;
      font-size: 0.9rem;
      color: var(--accent-primary);
    }

    .order-arrows {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;

      @media (max-width: 580px) {
        flex-direction: row;
        gap: 0.4rem;
      }
    }

    .arrow-btn {
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 0.375rem;
      border: 1px solid var(--glass-border);
      background: var(--bg-secondary);
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.15s;

      &:hover:not(:disabled) {
        background: var(--accent-primary);
        color: #ffffff;
        border-color: transparent;
      }

      &:disabled {
        opacity: 0.25;
        cursor: not-allowed;
      }
    }

    .exp-content {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .exp-header-row { display: flex; justify-content: space-between; align-items: flex-start; }
    .exp-dates { font-size: 0.8rem; color: var(--text-muted); }
    .exp-role { font-size: 1.15rem; font-weight: 700; margin: 0.15rem 0; }
    .exp-company { font-size: 0.95rem; font-weight: 600; }
    .badge-type { font-size: 0.8rem; color: var(--text-muted); font-weight: 500; }
    .exp-desc { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; white-space: pre-line; }
    .exp-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
    .skills-tags-row { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .mini-tag { font-size: 0.75rem; background: rgba(99, 102, 241, 0.1); color: var(--accent-primary); padding: 0.2rem 0.5rem; border-radius: 0.375rem; }
    .exp-actions { display: flex; gap: 0.35rem; }
    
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

      @media (max-width: 600px) {
        padding: 0.5rem;
      }
    }
    .modal-card { 
      max-width: 650px; 
      width: 100%; 
      max-height: 90vh; 
      overflow-y: auto; 
      padding: 2rem; 

      @media (max-width: 600px) {
        padding: 1.25rem 1rem;
        border-radius: 1rem;
      }
    }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .close-btn { background: none; border: none; color: var(--text-muted); font-size: 1.25rem; cursor: pointer; }
    .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
    .checkbox-row { margin: 0.25rem 0; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.85rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
    .alert { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 0.5rem; font-size: 0.85rem; }
    .alert-success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .alert-danger { background: rgba(239, 68, 68, 0.15); color: #f87171; }
  `]
})
export class ExperiencesManagerComponent implements OnInit {
  experiences: Experience[] = [];
  loading = true;
  reordering = false;
  showModal = false;
  isEditing = false;
  saving = false;
  alertMessage = '';
  isSuccess = true;

  currentFilter: 'all' | 'work' | 'education' = 'all';

  skillsString = '';
  currentExp: Experience = this.getBlankExperience();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadExperiences();
  }

  get workCount(): number {
    return this.experiences.filter(e => e.type !== 'Education').length;
  }

  get eduCount(): number {
    return this.experiences.filter(e => e.type === 'Education').length;
  }

  get filteredExperiences(): Experience[] {
    if (this.currentFilter === 'work') {
      return this.experiences.filter(e => e.type !== 'Education');
    }
    if (this.currentFilter === 'education') {
      return this.experiences.filter(e => e.type === 'Education');
    }
    return this.experiences;
  }

  loadExperiences(): void {
    this.loading = true;
    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.experiences = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  moveUp(index: number): void {
    if (index <= 0) return;
    this.swapItems(index, index - 1);
  }

  moveDown(index: number): void {
    if (index >= this.filteredExperiences.length - 1) return;
    this.swapItems(index, index + 1);
  }

  private swapItems(fromIndex: number, toIndex: number): void {
    const list = this.filteredExperiences;
    const itemA = list[fromIndex];
    const itemB = list[toIndex];

    // Trouver leurs index réels dans this.experiences
    const realIndexA = this.experiences.findIndex(e => e.id === itemA.id);
    const realIndexB = this.experiences.findIndex(e => e.id === itemB.id);

    if (realIndexA === -1 || realIndexB === -1) return;

    // Permuter dans le tableau local
    const temp = this.experiences[realIndexA];
    this.experiences[realIndexA] = this.experiences[realIndexB];
    this.experiences[realIndexB] = temp;

    // Préparer les nouveaux ordres
    const payload = this.experiences.map((exp, idx) => ({
      id: exp.id!,
      order: idx + 1
    }));

    this.reordering = true;
    this.api.reorderExperiences(payload).subscribe({
      next: (res) => {
        this.reordering = false;
        if (res.success) {
          this.showAlert('Ordre mis à jour !', true);
        }
      },
      error: () => {
        this.reordering = false;
        this.showAlert('Erreur lors de la sauvegarde de l\'ordre', false);
        this.loadExperiences();
      }
    });
  }

  getBlankExperience(): Experience {
    return {
      role: '',
      company: '',
      type: 'Full-time',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      location: '',
      skills: []
    };
  }

  onSkillsChange(skillsStr: string): void {
    this.skillsString = skillsStr;
    this.currentExp.skills = skillsStr.split(',').map(s => s.trim()).filter(Boolean);
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.currentExp = this.getBlankExperience();
    this.skillsString = '';
    this.showModal = true;
  }

  openEditModal(exp: Experience): void {
    this.isEditing = true;
    this.currentExp = { ...exp };
    this.skillsString = (exp.skills || []).join(', ');
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveExperience(): void {
    this.saving = true;
    if (this.isEditing && this.currentExp.id) {
      this.api.updateExperience(this.currentExp.id, this.currentExp).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Expérience mise à jour !', true);
            this.closeModal();
            this.loadExperiences();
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
      this.api.createExperience(this.currentExp).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.showAlert('Expérience ajoutée avec succès !', true);
            this.closeModal();
            this.loadExperiences();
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

  deleteExperience(id: string): void {
    if (confirm('Supprimer cette expérience ?')) {
      this.api.deleteExperience(id).subscribe({
        next: () => {
          this.showAlert('Expérience supprimée avec succès', true);
          this.loadExperiences();
        }
      });
    }
  }

  private showAlert(msg: string, success: boolean): void {
    this.alertMessage = msg;
    this.isSuccess = success;
    setTimeout(() => this.alertMessage = '', 3000);
  }
}
