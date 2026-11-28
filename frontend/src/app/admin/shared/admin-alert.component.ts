import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AdminAlertService } from './admin-alert.service';

// Notification flottante de l'administration, visible même au-dessus des modales
@Component({
  selector: 'app-admin-alert',
  template: `
    <div class="admin-alert-zone" role="status" aria-live="polite">
      <div
        *ngIf="alertService.alerte$ | async as alerte"
        class="admin-alert"
        [class.alert-success]="alerte.succes"
        [class.alert-danger]="!alerte.succes"
      >
        <i [class]="alerte.succes ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'" aria-hidden="true"></i>
        <span class="alert-text">{{ alerte.message }}</span>
        <button type="button" class="alert-close" (click)="alertService.fermer()" aria-label="Fermer la notification">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .admin-alert-zone {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 1100;
      max-width: min(420px, calc(100vw - 2rem));
    }
    .admin-alert {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.75rem 0.85rem 0.75rem 1rem;
      border-radius: 0.625rem;
      font-size: 0.875rem;
      font-weight: 500;
      background: var(--bg-secondary);
      border: 1px solid var(--glass-border);
      box-shadow: var(--glass-shadow);
      animation: fadeIn 0.25s ease-out;
    }
    .alert-success { color: var(--text-success); border-color: rgba(16, 185, 129, 0.45); }
    .alert-danger { color: var(--text-danger); border-color: rgba(239, 68, 68, 0.45); }
    .alert-text { flex: 1; overflow-wrap: anywhere; }
    .alert-close {
      background: none;
      border: none;
      color: inherit;
      cursor: pointer;
      padding: 0.25rem;
      font-size: 0.95rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AdminAlertComponent {
  constructor(public alertService: AdminAlertService) {}
}
