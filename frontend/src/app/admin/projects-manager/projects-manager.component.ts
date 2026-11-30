import { Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Project } from '../../core/models/portfolio.models';
import { CATEGORIES_PROJETS, categoriesAvecValeur } from '../../core/constants/categories';
import { AdminAlertService } from '../shared/admin-alert.service';

@Component({
  selector: 'app-projects-manager',
  template: `
    <header class="admin-entete">
      <div>
        <h1 class="titre-2">Projets</h1>
        <p>Les projets présentés sur le site. Ceux mis en avant apparaissent aussi sur l'accueil.</p>
      </div>
      <button type="button" (click)="openCreateModal()" class="bouton bouton-principal">
        <app-icone nom="plus" [taille]="18"></app-icone>Nouveau projet
      </button>
    </header>

    <!-- Pendant un rechargement, le tableau reste affiché : ses boutons gardent le focus -->
    @if (loading && projects.length === 0) {
      <div class="etat-chargement">
        <app-icone nom="loader-circle" [taille]="18"></app-icone>Chargement des projets
      </div>
    }

    @if (!loading && loadError) {
      <div class="etat-vide">
        <p>Impossible de charger les projets pour le moment.</p>
        <button type="button" (click)="loadProjects()" class="bouton">
          <app-icone nom="rotate-cw" [taille]="18"></app-icone>Réessayer
        </button>
      </div>
    }

    @if (!loading && !loadError && projects.length === 0) {
      <div class="etat-vide">
        <p class="texte-fort">Aucun projet</p>
        <p>Cliquez sur « Nouveau projet » pour ajouter le premier.</p>
      </div>
    }

    @if (projects.length > 0) {
      <div class="admin-cadre">
        <table class="admin-tableau">
          <caption class="visuellement-masque">Projets enregistrés</caption>
          <thead>
            <tr>
              <th scope="col">Projet</th>
              <th scope="col">Technologies</th>
              <th scope="col">Accueil</th>
              <th scope="col" class="admin-colonne-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (project of projects; track project.id) {
              <tr>
                <td>
                  <div class="projet">
                    @if (project.coverImage) {
                      <img [src]="project.coverImage" alt="" class="vignette" loading="lazy" />
                    } @else {
                      <span class="vignette" aria-hidden="true"></span>
                    }
                    <span class="admin-nom">
                      <strong>{{ project.title }}</strong>
                      <span class="meta">{{ project.category }}</span>
                    </span>
                  </div>
                </td>
                <td data-libelle="Technologies">
                  <ul class="etiquettes">
                    @for (tag of project.tags.slice(0, 3); track $index) {
                      <li class="etiquette">{{ tag }}</li>
                    }
                    @if (project.tags.length > 3) {
                      <li class="etiquette" [attr.aria-label]="project.tags.length - 3 + ' autres technologies'">+{{ project.tags.length - 3 }}</li>
                    }
                  </ul>
                </td>
                <td data-libelle="Accueil">
                  @if (project.featured) {
                    <span class="etiquette etiquette-accent">Mis en avant</span>
                  } @else {
                    <span class="meta">Non</span>
                  }
                </td>
                <td class="admin-colonne-actions">
                  <div class="admin-actions">
                    <button type="button" (click)="openEditModal(project)" class="bouton admin-bouton-petit" [attr.aria-label]="'Modifier le projet ' + project.title">
                      <app-icone nom="square-pen"></app-icone>Modifier
                    </button>
                    <button type="button" (click)="deleteProject(project.id!)" class="bouton admin-bouton-petit admin-bouton-danger" [attr.aria-label]="'Supprimer le projet ' + project.title">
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
        <div class="admin-modale" appPiegeFocus (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
          <div class="admin-modale-entete">
            <h2 class="titre-3" id="project-modal-title">{{ isEditing ? 'Modifier le projet' : 'Nouveau projet' }}</h2>
            <button type="button" class="bouton bouton-icone" (click)="closeModal()" aria-label="Fermer sans enregistrer">
              <app-icone nom="x"></app-icone>
            </button>
          </div>
          <form #projectForm="ngForm" (ngSubmit)="saveProject(projectForm)" class="admin-formulaire">
            <p class="petit">Les champs marqués d'un astérisque (*) sont obligatoires.</p>
            <div class="champ">
              <label class="champ-libelle" for="project-title">Titre <span class="admin-requis" aria-hidden="true">*</span></label>
              <input
                type="text"
                id="project-title"
                [(ngModel)]="currentProject.title"
                #titleCtrl="ngModel"
                name="title"
                required
                maxlength="200"
                class="champ-saisie"
                placeholder="Tableaux de bord Power BI du comité de direction"
                [attr.aria-invalid]="titleCtrl.invalid && (titleCtrl.touched || projectForm.submitted)"
                [attr.aria-describedby]="titleCtrl.invalid && (titleCtrl.touched || projectForm.submitted) ? 'project-title-erreur project-title-aide' : 'project-title-aide'"
              />
              @if (titleCtrl.invalid && (titleCtrl.touched || projectForm.submitted)) {
                <p id="project-title-erreur" class="champ-message-erreur">Indiquez le titre du projet.</p>
              }
              <!-- Le slug est régénéré par le backend à partir du titre : simple information -->
              <p class="champ-aide" id="project-title-aide">
                L'adresse de la page est générée à partir du titre@if (isEditing && currentProject.slug) {<span> (actuelle : <code>{{ currentProject.slug }}</code>)</span>}.
              </p>
            </div>
            <div class="admin-rangee">
              <div class="champ">
                <label class="champ-libelle" for="project-category">Catégorie <span class="admin-requis" aria-hidden="true">*</span></label>
                <select id="project-category" [(ngModel)]="currentProject.category" name="category" required class="champ-saisie">
                  @for (cat of categoriesDisponibles; track $index) {
                    <option [value]="cat">{{ cat }}</option>
                  }
                </select>
              </div>
              <div class="champ">
                <label class="champ-libelle" for="project-tags">Technologies</label>
                <input
                  type="text"
                  id="project-tags"
                  maxlength="500"
                  [ngModel]="tagsString"
                  (ngModelChange)="onTagsChange($event)"
                  name="tagsString"
                  class="champ-saisie"
                  placeholder="Power BI, DAX, SQL"
                  aria-describedby="project-tags-aide"
                />
                <p class="champ-aide" id="project-tags-aide">Séparées par des virgules.</p>
              </div>
            </div>
            <div class="champ">
              <label class="champ-libelle" for="project-summary">Résumé <span class="admin-requis" aria-hidden="true">*</span></label>
              <input
                type="text"
                id="project-summary"
                [(ngModel)]="currentProject.summary"
                #summaryCtrl="ngModel"
                name="summary"
                required
                maxlength="300"
                class="champ-saisie"
                placeholder="Une ou deux phrases affichées sur la carte du projet"
                [attr.aria-invalid]="summaryCtrl.invalid && (summaryCtrl.touched || projectForm.submitted)"
                [attr.aria-describedby]="summaryCtrl.invalid && (summaryCtrl.touched || projectForm.submitted) ? 'project-summary-erreur' : null"
              />
              @if (summaryCtrl.invalid && (summaryCtrl.touched || projectForm.submitted)) {
                <p id="project-summary-erreur" class="champ-message-erreur">Indiquez un résumé d'une ou deux phrases.</p>
              }
            </div>
            <div class="champ">
              <label class="champ-libelle" for="project-description">Description complète</label>
              <textarea
                id="project-description"
                [(ngModel)]="currentProject.description"
                name="description"
                maxlength="5000"
                rows="4"
                class="champ-saisie"
                placeholder="Contexte, réalisation et résultats"
              ></textarea>
            </div>
            <div class="champ">
              <label class="champ-libelle" for="project-coverImage">Image de couverture</label>
              <div class="admin-champ-fichier">
                <input
                  type="text"
                  id="project-coverImage"
                  [(ngModel)]="currentProject.coverImage"
                  name="coverImage"
                  maxlength="500"
                  class="champ-saisie"
                  placeholder="https://… ou téléversez une image"
                />
                <label class="bouton admin-fichier" [class.admin-fichier-inactif]="uploadingImage">
                  <app-icone [nom]="uploadingImage ? 'loader-circle' : 'cloud-upload'" [taille]="18"></app-icone>
                  <span>{{ uploadingImage ? 'Envoi en cours' : 'Téléverser' }}</span>
                  <input type="file" (change)="onFileSelected($event)" [disabled]="uploadingImage" accept="image/*" class="visuellement-masque" aria-label="Téléverser une image de couverture" />
                </label>
              </div>
              @if (currentProject.coverImage) {
                <img [src]="currentProject.coverImage" alt="Aperçu de l'image de couverture" class="apercu" />
              }
            </div>
            <div class="admin-rangee">
              <div class="champ">
                <label class="champ-libelle" for="project-demoUrl">Lien de la démo</label>
                <input
                  type="text"
                  id="project-demoUrl"
                  [(ngModel)]="currentProject.demoUrl"
                  name="demoUrl"
                  maxlength="500"
                  class="champ-saisie"
                  placeholder="https://mon-projet.com"
                  aria-describedby="project-demoUrl-aide"
                />
                <p class="champ-aide" id="project-demoUrl-aide">Le site en ligne du projet. Laissez vide s'il n'y en a pas : un lien identique au dépôt GitHub n'est pas affiché.</p>
              </div>
              <div class="champ">
                <label class="champ-libelle" for="project-githubUrl">Lien GitHub</label>
                <input
                  type="text"
                  id="project-githubUrl"
                  [(ngModel)]="currentProject.githubUrl"
                  name="githubUrl"
                  maxlength="500"
                  class="champ-saisie"
                  placeholder="https://github.com/compte/projet"
                />
              </div>
            </div>
            <label class="admin-case">
              <input type="checkbox" [(ngModel)]="currentProject.featured" name="featured" />
              <span>Mettre en avant sur la page d'accueil</span>
            </label>
            <div class="admin-pied">
              <button type="button" (click)="closeModal()" class="bouton">Annuler</button>
              <button type="submit" [disabled]="saving" class="bouton bouton-principal">
                @if (saving) {
                  <app-icone nom="loader-circle" [taille]="18"></app-icone>Enregistrement
                } @else {
                  {{ isEditing ? 'Enregistrer les modifications' : 'Créer le projet' }}
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
    `,
  styles: [`
    .projet {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-width: 0;
    }
    /* Vignette 16:10 ; sans capture, un aplat creux */
    .vignette {
      flex-shrink: 0;
      width: 64px;
      height: 40px;
      object-fit: cover;
      background: var(--creux);
      border: 1px solid var(--ligne);
      border-radius: var(--radius-sm);
    }
    .apercu {
      width: 100%;
      max-width: 320px;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      border: 1px solid var(--ligne);
      border-radius: var(--radius-lg);
    }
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
