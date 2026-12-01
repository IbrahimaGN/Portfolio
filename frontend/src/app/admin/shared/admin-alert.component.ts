import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AdminAlertService } from './admin-alert.service';

// Notification flottante de l'administration, visible même au-dessus des modales.
// L'état est porté par une icône et par le texte, jamais par la seule couleur.
@Component({
  selector: 'app-admin-alert',
  template: `
    <div class="zone" role="status" aria-live="polite">
      @if (alertService.alerte$ | async; as alerte) {
        <div class="alerte" [class.alerte-erreur]="!alerte.succes">
          <app-icone [nom]="alerte.succes ? 'circle-check' : 'triangle-alert'" [taille]="18" class="alerte-icone"></app-icone>
          <span class="alerte-texte">
            <span class="visuellement-masque">{{ alerte.succes ? 'Succès : ' : 'Erreur : ' }}</span>{{ alerte.message }}
          </span>
          <button type="button" class="alerte-fermer" (click)="alertService.fermer()" aria-label="Fermer la notification">
            <app-icone nom="x" [taille]="16"></app-icone>
          </button>
        </div>
      }
    </div>
    `,
  styles: [`
    .zone {
      position: fixed;
      top: var(--space-4);
      right: var(--space-4);
      z-index: 1100;
      width: min(420px, calc(100vw - 2 * var(--space-4)));
    }
    .alerte {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-3) var(--space-3) var(--space-4);
      font-size: 15px;
      line-height: 22px;
      color: var(--encre);
      background: var(--surface);
      border: 1px solid var(--ligne);
      border-radius: var(--radius-md);
      box-shadow: var(--ombre-flottant);
      animation: apparition var(--duree-courte) var(--courbe-sortie);
    }
    .alerte-icone {
      margin-top: 2px;
      color: var(--succes);
    }
    .alerte-erreur {
      background: var(--danger-doux);
      .alerte-icone { color: var(--danger); }
    }
    .alerte-texte {
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .alerte-fermer {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      margin: -3px 0;
      color: var(--encre-2);
      background: transparent;
      border: 0;
      border-radius: var(--radius-sm);
      cursor: pointer;
      &:hover { color: var(--encre); background: var(--creux); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminAlertComponent {
  constructor(public alertService: AdminAlertService) {}
}
