import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Experience } from '../../core/models/portfolio.models';
import { AdminAlertService } from '../shared/admin-alert.service';

// Valeurs stockées en base et libellés affichés (liste et <select>)
const TYPES_PARCOURS: { valeur: string; libelle: string }[] = [
  { valeur: 'Full-time', libelle: 'CDI / Temps plein' },
  { valeur: 'Freelance', libelle: 'Freelance / Prestation' },
  { valeur: 'Internship', libelle: 'Stage / Alternance' },
  { valeur: 'Education', libelle: 'Formation / Diplôme' }
];

@Component({
  selector: 'app-experiences-manager',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Parcours</h1>
        <p>Expériences professionnelles et formations de la page Parcours, dans leur ordre d'affichage.</p>
      </div>
      <button type="button" (click)="openCreateModal()" class="bouton bouton-principal">
        <app-icone nom="plus" [taille]="18"></app-icone>Nouvelle entrée
      </button>
    </header>

    <div class="admin-outils">
      <div class="onglets" role="group" aria-label="Filtrer le parcours">
        <button type="button" class="onglet" [attr.aria-pressed]="currentFilter === 'all'" (click)="currentFilter = 'all'">
          Tout ({{ experiences.length }})
        </button>
        <button type="button" class="onglet" [attr.aria-pressed]="currentFilter === 'work'" (click)="currentFilter = 'work'">
          Expériences ({{ workCount }})
        </button>
        <button type="button" class="onglet" [attr.aria-pressed]="currentFilter === 'education'" (click)="currentFilter = 'education'">
          Formations ({{ eduCount }})
        </button>
      </div>
      <p class="petit">Les flèches changent l'ordre d'affichage sur le site.</p>
    </div>

    <!-- Pendant un rechargement, la liste reste affichée : ses boutons gardent le focus -->
    @if (loading && experiences.length === 0) {
      <div class="etat-chargement">
        <app-icone nom="loader-circle" [taille]="18"></app-icone>Chargement du parcours
      </div>
    }

    @if (!loading && loadError) {
      <div class="etat-vide">
        <p>Impossible de charger les expériences pour le moment.</p>
        <button type="button" (click)="loadExperiences()" class="bouton">
          <app-icone nom="rotate-cw" [taille]="18"></app-icone>Réessayer
        </button>
      </div>
    }

    @if (!loading && !loadError && filteredExperiences.length === 0) {
      <div class="etat-vide">
        <p>Aucune entrée dans cette liste.</p>
      </div>
    }

    @if (filteredExperiences.length > 0) {
      <ol class="admin-cadre admin-liste">
        @for (exp of filteredExperiences; track exp.id; let i = $index) {
          <li class="admin-ligne">
            <div class="ordre">
              <span class="meta rang">{{ i + 1 }}</span>
              <!-- aria-disabled et non disabled : le bouton garde le focus quand l'entrée arrive en haut
                   ou pendant l'enregistrement de l'ordre (le clic est alors ignoré) -->
              <button
                type="button"
                [id]="'monter-' + exp.id"
                (click)="deplacer(i, -1)"
                [attr.aria-disabled]="i === 0 || reordering"
                class="bouton bouton-fleche"
                [attr.aria-label]="'Monter : ' + exp.role"
              >
                <app-icone nom="chevron-up" [taille]="18"></app-icone>
              </button>
              <button
                type="button"
                [id]="'descendre-' + exp.id"
                (click)="deplacer(i, 1)"
                [attr.aria-disabled]="i === filteredExperiences.length - 1 || reordering"
                class="bouton bouton-fleche"
                [attr.aria-label]="'Descendre : ' + exp.role"
              >
                <app-icone nom="chevron-down" [taille]="18"></app-icone>
              </button>
            </div>
            <div class="entree">
              <p class="meta">
                {{ exp.startDate }} – {{ exp.current ? 'aujourd’hui' : (exp.endDate || '…') }} · {{ libelleType(exp.type) }}
              </p>
              <h2 class="entree-titre">{{ exp.role }}</h2>
              <p class="entree-lieu">{{ exp.company }}@if (exp.location) {<span>, {{ exp.location }}</span>}</p>
              <p class="entree-texte">{{ exp.description }}</p>
              @if (exp.current || exp.skills?.length) {
                <ul class="etiquettes">
                  @if (exp.current) {
                    <li class="etiquette etiquette-accent">En cours</li>
                  }
                  @for (skill of exp.skills; track $index) {
                    <li class="etiquette">{{ skill }}</li>
                  }
                </ul>
              }
            </div>
            <div class="admin-actions">
              <button type="button" (click)="openEditModal(exp)" class="bouton admin-bouton-petit" [attr.aria-label]="'Modifier : ' + exp.role">
                <app-icone nom="square-pen"></app-icone>Modifier
              </button>
              <button type="button" (click)="deleteExperience(exp.id!)" class="bouton admin-bouton-petit admin-bouton-danger" [attr.aria-label]="'Supprimer : ' + exp.role">
                <app-icone nom="trash-2"></app-icone>Supprimer
              </button>
            </div>
          </li>
        }
      </ol>
    }

    <!-- FENÊTRE DE CRÉATION / MODIFICATION -->
    @if (showModal) {
      <div class="admin-voile" (click)="closeModal()">
        <div class="admin-modale" appPiegeFocus (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="exp-modal-title">
          <div class="admin-modale-entete">
            <h2 class="titre-3" id="exp-modal-title">{{ isEditing ? 'Modifier l’entrée' : 'Nouvelle entrée du parcours' }}</h2>
            <button type="button" class="bouton bouton-icone" (click)="closeModal()" aria-label="Fermer sans enregistrer">
              <app-icone nom="x"></app-icone>
            </button>
          </div>
          <form #expForm="ngForm" (ngSubmit)="saveExperience(expForm)" class="admin-formulaire">
            <p class="petit">Les champs marqués d'un astérisque (*) sont obligatoires.</p>
            <div class="admin-rangee">
              <div class="champ">
                <label class="champ-libelle" for="exp-role">Poste ou diplôme <span class="admin-requis" aria-hidden="true">*</span></label>
                <input type="text" id="exp-role" [(ngModel)]="currentExp.role" #roleCtrl="ngModel" name="role" maxlength="200" required class="champ-saisie"
                  placeholder="Data analyst BI" [attr.aria-invalid]="roleCtrl.invalid && (roleCtrl.touched || expForm.submitted)"
                  [attr.aria-describedby]="roleCtrl.invalid && (roleCtrl.touched || expForm.submitted) ? 'exp-role-erreur' : null" />
                @if (roleCtrl.invalid && (roleCtrl.touched || expForm.submitted)) {
                  <p id="exp-role-erreur" class="champ-message-erreur">Indiquez le poste ou le diplôme.</p>
                }
              </div>
              <div class="champ">
                <label class="champ-libelle" for="exp-company">Entreprise ou établissement <span class="admin-requis" aria-hidden="true">*</span></label>
                <input type="text" id="exp-company" [(ngModel)]="currentExp.company" #companyCtrl="ngModel" name="company" maxlength="200" required class="champ-saisie"
                  placeholder="SONATEL" [attr.aria-invalid]="companyCtrl.invalid && (companyCtrl.touched || expForm.submitted)"
                  [attr.aria-describedby]="companyCtrl.invalid && (companyCtrl.touched || expForm.submitted) ? 'exp-company-erreur' : null" />
                @if (companyCtrl.invalid && (companyCtrl.touched || expForm.submitted)) {
                  <p id="exp-company-erreur" class="champ-message-erreur">Indiquez l'entreprise ou l'établissement.</p>
                }
              </div>
            </div>
            <div class="admin-rangee">
              <div class="champ">
                <label class="champ-libelle" for="exp-type">Type <span class="admin-requis" aria-hidden="true">*</span></label>
                <select id="exp-type" [(ngModel)]="currentExp.type" name="type" required class="champ-saisie">
                  @for (type of types; track type.valeur) {
                    <option [value]="type.valeur">{{ type.libelle }}</option>
                  }
                </select>
              </div>
              <div class="champ">
                <label class="champ-libelle" for="exp-location">Lieu</label>
                <input type="text" id="exp-location" [(ngModel)]="currentExp.location" name="location" maxlength="150" class="champ-saisie" placeholder="Dakar, Sénégal" />
              </div>
            </div>
            <div class="admin-rangee">
              <div class="champ">
                <label class="champ-libelle" for="exp-startDate">Début <span class="admin-requis" aria-hidden="true">*</span></label>
                <input type="text" id="exp-startDate" [(ngModel)]="currentExp.startDate" #startCtrl="ngModel" name="startDate" maxlength="50" required class="champ-saisie"
                  placeholder="Juillet 2025" [attr.aria-invalid]="startCtrl.invalid && (startCtrl.touched || expForm.submitted)"
                  [attr.aria-describedby]="startCtrl.invalid && (startCtrl.touched || expForm.submitted) ? 'exp-startDate-erreur' : null" />
                @if (startCtrl.invalid && (startCtrl.touched || expForm.submitted)) {
                  <p id="exp-startDate-erreur" class="champ-message-erreur">Indiquez la date de début, par exemple Juillet 2025.</p>
                }
              </div>
              <div class="champ">
                <label class="champ-libelle" for="exp-endDate">Fin</label>
                <input type="text" id="exp-endDate" [(ngModel)]="currentExp.endDate" [disabled]="currentExp.current || false" name="endDate" maxlength="50" class="champ-saisie"
                  placeholder="Juin 2026" aria-describedby="exp-endDate-aide" />
                <p class="champ-aide" id="exp-endDate-aide">Laissez vide si l'entrée est en cours.</p>
              </div>
            </div>
            <label class="admin-case">
              <input type="checkbox" [ngModel]="currentExp.current" (ngModelChange)="onCurrentChange($event)" name="current" />
              <span>Poste actuel ou formation en cours</span>
            </label>
            <div class="champ">
              <label class="champ-libelle" for="exp-description">Missions et réalisations <span class="admin-requis" aria-hidden="true">*</span></label>
              <textarea id="exp-description" [(ngModel)]="currentExp.description" #descCtrl="ngModel" name="description" maxlength="5000" required rows="4" class="champ-saisie"
                placeholder="Missions, outils utilisés et résultats" [attr.aria-invalid]="descCtrl.invalid && (descCtrl.touched || expForm.submitted)"
                [attr.aria-describedby]="descCtrl.invalid && (descCtrl.touched || expForm.submitted) ? 'exp-description-erreur' : null"></textarea>
              @if (descCtrl.invalid && (descCtrl.touched || expForm.submitted)) {
                <p id="exp-description-erreur" class="champ-message-erreur">Décrivez les missions et les réalisations.</p>
              }
            </div>
            <div class="champ">
              <label class="champ-libelle" for="exp-skills">Compétences</label>
              <input type="text" id="exp-skills" maxlength="500" [ngModel]="skillsString" (ngModelChange)="onSkillsChange($event)" name="skillsString" class="champ-saisie"
                placeholder="Power BI, DAX, SQL" aria-describedby="exp-skills-aide" />
              <p class="champ-aide" id="exp-skills-aide">Séparées par des virgules.</p>
            </div>
            <div class="admin-pied">
              <button type="button" (click)="closeModal()" class="bouton">Annuler</button>
              <button type="submit" [disabled]="saving" class="bouton bouton-principal">
                @if (saving) {
                  <app-icone nom="loader-circle" [taille]="18"></app-icone>Enregistrement
                } @else {
                  {{ isEditing ? 'Enregistrer les modifications' : 'Ajouter l’entrée' }}
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
    `,
  styles: [`
    .ordre {
      display: grid;
      justify-items: center;
      gap: var(--space-1);
      @container (max-width: 759px) {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
    }
    .rang { font-variant-numeric: tabular-nums; }
    .bouton-fleche {
      width: 36px;
      height: 36px;
      padding: 0;
      @container (max-width: 759px) { width: 44px; height: 44px; }
    }
    .entree {
      display: grid;
      gap: var(--space-1);
      min-width: 0;
      .etiquettes { margin-top: var(--space-2); }
    }
    .entree-titre {
      font: 600 17px/24px var(--font-sans);
      letter-spacing: 0;
    }
    .entree-lieu { color: var(--encre-2); }
    .entree-texte {
      display: -webkit-box;
      overflow: hidden;
      font-size: 15px;
      line-height: 22px;
      color: var(--encre-2);
      white-space: pre-line;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ExperiencesManagerComponent implements OnInit {
  experiences: Experience[] = [];
  loading = true;
  loadError = false;
  reordering = false;
  showModal = false;
  isEditing = false;
  saving = false;

  currentFilter: 'all' | 'work' | 'education' = 'all';

  readonly types = TYPES_PARCOURS;

  skillsString = '';
  currentExp: Experience = this.getBlankExperience();

  constructor(private api: ApiService, private alertService: AdminAlertService) {}

  ngOnInit(): void {
    this.loadExperiences();
  }

  // Fermeture de la modale avec la touche Échap
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal) {
      this.closeModal();
    }
  }

  // Libellé français du type ; une valeur inconnue en base est affichée telle quelle
  libelleType(type?: string): string {
    return TYPES_PARCOURS.find(t => t.valeur === type)?.libelle ?? type ?? '';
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
    this.loadError = false;
    this.api.getExperiences().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.experiences = res.data;
        }
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.loadError = true;
        this.alertService.erreurHttp(err, 'Impossible de charger les expériences.');
      }
    });
  }

  // Flèche de réordonnancement : ignorée si elle est inactive (bord de liste ou enregistrement en
  // cours) ; après la permutation, le focus revient sur la même flèche de l'entrée déplacée,
  // car le déplacement de la ligne dans le DOM le fait perdre
  deplacer(index: number, sens: -1 | 1): void {
    const liste = this.filteredExperiences;
    const cible = index + sens;
    if (this.reordering || cible < 0 || cible >= liste.length) return;
    const idBouton = (sens < 0 ? 'monter-' : 'descendre-') + liste[index].id;
    if (sens < 0) {
      this.moveUp(index);
    } else {
      this.moveDown(index);
    }
    setTimeout(() => document.getElementById(idBouton)?.focus());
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
          this.alertService.succes('Ordre mis à jour !');
        }
      },
      error: (err) => {
        this.reordering = false;
        this.alertService.erreurHttp(err, 'Erreur lors de la sauvegarde de l\'ordre');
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

  // « Poste actuel » coché : la date de fin n'a plus de sens, on la vide
  onCurrentChange(current: boolean): void {
    this.currentExp.current = current;
    if (current) {
      this.currentExp.endDate = '';
    }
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

  saveExperience(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.alertService.erreur('Veuillez remplir les champs obligatoires (*) : poste, entreprise, date de début et description.');
      return;
    }

    if (this.currentExp.current) {
      this.currentExp.endDate = '';
    }

    this.saving = true;
    if (this.isEditing && this.currentExp.id) {
      this.api.updateExperience(this.currentExp.id, this.currentExp).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Expérience mise à jour !');
            this.closeModal();
            this.loadExperiences();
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
      this.api.createExperience(this.currentExp).subscribe({
        next: (res) => {
          this.saving = false;
          if (res.success) {
            this.alertService.succes('Expérience ajoutée avec succès !');
            this.closeModal();
            this.loadExperiences();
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

  deleteExperience(id: string): void {
    if (confirm('Supprimer cette expérience ?')) {
      this.api.deleteExperience(id).subscribe({
        next: () => {
          this.alertService.succes('Expérience supprimée avec succès');
          this.loadExperiences();
        },
        error: (err) => this.alertService.erreurHttp(err, 'La suppression de l’expérience a échoué.')
      });
    }
  }
}
