import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Skill } from '../../core/models/portfolio.models';
import { CATEGORIES_COMPETENCES, categoriesAvecValeur } from '../../core/constants/categories';
import { AdminAlertService } from '../shared/admin-alert.service';

@Component({
  selector: 'app-skills-manager',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Compétences</h1>
        <p>Les compétences de la page Compétences, avec leur catégorie et leur niveau de maîtrise.</p>
      </div>
      <button type="button" (click)="openCreateModal()" class="bouton bouton-principal">
        <app-icone nom="plus" [taille]="18"></app-icone>Nouvelle compétence
      </button>
    </header>

    <!-- Pendant un rechargement, le tableau reste affiché : ses boutons gardent le focus -->
    @if (loading && skills.length === 0) {
      <div class="etat-chargement">
        <app-icone nom="loader-circle" [taille]="18"></app-icone>Chargement des compétences
      </div>
    }

    @if (!loading && loadError) {
      <div class="etat-vide">
        <p>Impossible de charger les compétences pour le moment.</p>
        <button type="button" (click)="loadSkills()" class="bouton">
          <app-icone nom="rotate-cw" [taille]="18"></app-icone>Réessayer
        </button>
      </div>
    }

    @if (!loading && !loadError && skills.length === 0) {
      <div class="etat-vide">
        <p class="texte-fort">Aucune compétence</p>
        <p>Cliquez sur « Nouvelle compétence » pour ajouter la première.</p>
      </div>
    }

    @if (skills.length > 0) {
      <div class="admin-cadre">
        <table class="admin-tableau">
          <caption class="visuellement-masque">Compétences enregistrées</caption>
          <thead>
            <tr>
              <th scope="col">Compétence</th>
              <th scope="col">Niveau</th>
              <th scope="col">Accueil</th>
              <th scope="col" class="admin-colonne-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (skill of skills; track skill.id) {
              <tr>
                <td>
                  <span class="admin-nom">
                    <strong>{{ skill.name }}</strong>
                    <span class="meta">{{ skill.category }}</span>
                  </span>
                </td>
                <td data-libelle="Niveau">
                  <span class="niveau">
                    <span class="jauge" aria-hidden="true"><span [style.width.%]="skill.level"></span></span>
                    <span class="meta niveau-valeur">{{ skill.level }} %</span>
                  </span>
                </td>
                <td data-libelle="Accueil">
                  @if (skill.featured) {
                    <span class="etiquette etiquette-accent">Mise en avant</span>
                  } @else {
                    <span class="meta">Non</span>
                  }
                </td>
                <td class="admin-colonne-actions">
                  <div class="admin-actions">
                    <button type="button" (click)="openEditModal(skill)" class="bouton admin-bouton-petit" [attr.aria-label]="'Modifier la compétence ' + skill.name">
                      <app-icone nom="square-pen"></app-icone>Modifier
                    </button>
                    <button type="button" (click)="deleteSkill(skill.id!)" class="bouton admin-bouton-petit admin-bouton-danger" [attr.aria-label]="'Supprimer la compétence ' + skill.name">
                      <app-icone nom="trash-2"></app-icone>Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <!-- FENÊTRE DE CRÉATION / MODIFICATION -->
    @if (showModal) {
      <div class="admin-voile" (click)="closeModal()">
        <div class="admin-modale admin-modale-etroite" appPiegeFocus (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="skill-modal-title">
          <div class="admin-modale-entete">
            <h2 class="titre-3" id="skill-modal-title">{{ isEditing ? 'Modifier la compétence' : 'Nouvelle compétence' }}</h2>
            <button type="button" class="bouton bouton-icone" (click)="closeModal()" aria-label="Fermer sans enregistrer">
              <app-icone nom="x"></app-icone>
            </button>
          </div>
          <form #skillForm="ngForm" (ngSubmit)="saveSkill(skillForm)" class="admin-formulaire">
            <p class="petit">Les champs marqués d'un astérisque (*) sont obligatoires.</p>
            <div class="champ">
              <label class="champ-libelle" for="skill-name">Nom <span class="admin-requis" aria-hidden="true">*</span></label>
              <input
                type="text"
                id="skill-name"
                [(ngModel)]="currentSkill.name"
                #nameCtrl="ngModel"
                name="name"
                required
                maxlength="100"
                class="champ-saisie"
                placeholder="Power BI, PostgreSQL, Angular"
                [attr.aria-invalid]="nameCtrl.invalid && (nameCtrl.touched || skillForm.submitted)"
                [attr.aria-describedby]="nameCtrl.invalid && (nameCtrl.touched || skillForm.submitted) ? 'skill-name-erreur' : null"
              />
              @if (nameCtrl.invalid && (nameCtrl.touched || skillForm.submitted)) {
                <p id="skill-name-erreur" class="champ-message-erreur">Indiquez le nom de la compétence.</p>
              }
            </div>
            <div class="champ">
              <label class="champ-libelle" for="skill-category">Catégorie <span class="admin-requis" aria-hidden="true">*</span></label>
              <select id="skill-category" [(ngModel)]="currentSkill.category" name="category" required class="champ-saisie">
                @for (cat of categoriesDisponibles; track $index) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
            </div>
            <div class="champ">
              <label class="champ-libelle" for="skill-level">Niveau de maîtrise <span class="admin-requis" aria-hidden="true">*</span></label>
              <div class="curseur">
                <input
                  type="range"
                  id="skill-level"
                  min="0"
                  max="100"
                  step="1"
                  required
                  [(ngModel)]="currentSkill.level"
                  name="level"
                  [attr.aria-valuetext]="currentSkill.level + ' %'"
                />
                <output class="chiffre-petit" for="skill-level">{{ currentSkill.level }} %</output>
              </div>
            </div>
            <label class="admin-case">
              <input type="checkbox" [(ngModel)]="currentSkill.featured" name="featured" />
              <span>Mettre en avant sur la page d'accueil</span>
            </label>
            <div class="admin-pied">
              <button type="button" (click)="closeModal()" class="bouton">Annuler</button>
              <button type="submit" [disabled]="saving" class="bouton bouton-principal">
                @if (saving) {
                  <app-icone nom="loader-circle" [taille]="18"></app-icone>Enregistrement
                } @else {
                  {{ isEditing ? 'Enregistrer les modifications' : 'Ajouter la compétence' }}
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
    `,
  styles: [`
    .niveau {
      display: inline-flex;
      align-items: center;
      gap: var(--space-3);
    }
    /* Jauge : aplat accent sur creux, rayon court (pas de pilule) */
    .jauge {
      display: block;
      width: 120px;
      height: 6px;
      overflow: hidden;
      background: var(--creux);
      border-radius: 2px;
      span { display: block; height: 100%; background: var(--accent); }
    }
    .niveau-valeur {
      min-width: 4ch;
      font-variant-numeric: tabular-nums;
      color: var(--encre-2);
    }
    .curseur {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      input { flex: 1; min-width: 0; accent-color: var(--accent); }
    }
    .chiffre-petit {
      min-width: 6ch;
      font: 500 16px/24px var(--font-mono);
      font-variant-numeric: tabular-nums;
      text-align: right;
      color: var(--encre);
    }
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
