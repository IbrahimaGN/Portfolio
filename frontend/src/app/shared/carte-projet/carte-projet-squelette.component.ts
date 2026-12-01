import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Squelette d'une carte projet, affiché pendant le chargement des projets (accueil, page Projets).
 * Même ordre et mêmes hauteurs que CarteProjet (visuel 16:10, titre sur deux lignes, résumé sur
 * deux lignes, fiche, liens) : la grille garde sa hauteur quand les vraies cartes arrivent.
 * Purement visuel : la liste qui le contient porte aria-hidden="true", l'annonce du chargement
 * est faite à côté (role="status").
 */
@Component({
  selector: 'app-carte-projet-squelette',
  template: `
    <div class="carte-squelette">
      <span class="squelette visuel"></span>
      <span>
        <span class="squelette-ligne titre"></span>
        <span class="squelette-ligne titre court"></span>
      </span>
      <span>
        <span class="squelette-ligne resume"></span>
        <span class="squelette-ligne resume court"></span>
      </span>
      <span class="fiche">
        <span class="squelette-ligne mono court"></span>
        <span class="squelette-ligne mono"></span>
        <span class="squelette-ligne mono court"></span>
      </span>
      <span class="squelette-ligne liens"></span>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    /* Mêmes retrait, espacements, bordure et ombre que .carte-projet */
    .carte-squelette {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      height: 100%;
      padding: var(--space-6);
      background: var(--surface);
      border: 1px solid var(--ligne);
      border-radius: var(--radius-lg);
      box-shadow: var(--ombre-1);
    }
    .visuel {
      aspect-ratio: 16 / 10;
      border-radius: var(--radius-md);
    }
    .titre { height: 28px; }
    .resume { height: 24px; }
    .fiche {
      display: grid;
      gap: var(--space-1);
      padding-top: var(--space-4);
      border-top: 1px solid var(--ligne);
    }
    .mono { height: 20px; }
    .liens { height: 42px; width: 40%; margin-top: auto; }
    .court { width: 60%; }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class CarteProjetSqueletteComponent {}
