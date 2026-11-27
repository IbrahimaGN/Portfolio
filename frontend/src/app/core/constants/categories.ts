// Catégories communes au site public (filtres) et à l'administration (<select>).
// Les valeurs sont les libellés exacts stockés en base : union des anciens filtres publics,
// des anciennes listes de l'admin et des valeurs du seed (backend/src/prisma/seed.js).

export const CATEGORIES_PROJETS: readonly string[] = [
  'Business Intelligence',
  'Data Science & IA',
  'Data Engineering',
  'Fullstack',
  'Backend',
  'Frontend',
  'Mobile',
  'DevOps',
  'Web',
  'IA / Backend'
];

export const CATEGORIES_COMPETENCES: readonly string[] = [
  'Business Intelligence',
  'Data Analysis',
  'Data Science & IA',
  'Data Engineering',
  'Frontend',
  'Backend',
  'Mobile',
  'Database',
  'DevOps',
  'Design & UX',
  'Tools'
];

// Liste à proposer dans un <select> d'édition : si la valeur actuelle (venue de la base)
// n'est pas connue, on l'ajoute pour ne pas afficher un select vide.
export function categoriesAvecValeur(categories: readonly string[], valeur?: string | null): string[] {
  const liste = [...categories];
  if (valeur && !liste.includes(valeur)) {
    liste.push(valeur);
  }
  return liste;
}
