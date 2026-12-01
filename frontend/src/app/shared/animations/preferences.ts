/**
 * Préférences de l'appareil lues par les directives d'animation du site public.
 * Chaque directive réagit aussi aux changements (réglage d'accessibilité modifié pendant la visite,
 * souris branchée sur une tablette…).
 */

/** Mouvements réduits demandés : aucune révélation, parallaxe, inclinaison, compteur… */
export const MOUVEMENT_REDUIT = '(prefers-reduced-motion: reduce)';

/** Souris ou pavé tactile (survol possible, pointeur précis) et mouvements acceptés :
 *  conditions de l'inclinaison des cartes et de l'effet magnétique des boutons */
export const POINTEUR_PRECIS = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * Appelle `rappel` tout de suite avec l'état de la requête média, puis à chacun de ses changements.
 * Renvoie la fonction qui arrête l'écoute (à appeler dans ngOnDestroy).
 * Sans matchMedia (navigateur très ancien), la requête est considérée comme fausse.
 */
export function surveillerMedia(requete: string, rappel: (correspond: boolean) => void): () => void {
  if (typeof window.matchMedia !== 'function') {
    rappel(false);
    return () => {};
  }
  const liste = window.matchMedia(requete);
  const ecouteur = (evenement: MediaQueryListEvent) => rappel(evenement.matches);
  rappel(liste.matches);
  liste.addEventListener('change', ecouteur);
  return () => liste.removeEventListener('change', ecouteur);
}

/** Mouvements réduits demandés à cet instant */
export function mouvementReduit(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(MOUVEMENT_REDUIT).matches;
}
