// Libellé d'un niveau de compétence (0 à 100), partagé par l'accueil et la page Compétences
export function libelleNiveau(niveau: number): string {
  if (niveau >= 90) return 'Expert';
  if (niveau >= 75) return 'Avancé';
  if (niveau >= 60) return 'Intermédiaire';
  return 'Notions';
}
