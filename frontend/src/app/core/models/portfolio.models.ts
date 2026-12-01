// ==========================================================================
// ATTENTION, CACHE LOCAL : les réponses publiques (Profile, Project, Skill, Experience) sont gardées
// dans le navigateur des visiteurs (services/api.service.ts, stale-while-revalidate). Si l'un de ces
// modèles change de forme (champ renommé, retiré ou de type différent), incrémenter VERSION_CACHE
// dans api.service.ts, sinon d'anciennes réponses de l'ancienne forme seront affichées au démarrage.
// ==========================================================================

export interface Profile {
  id?: string;
  fullName: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  cvUrl?: string;
  email: string;
  phone?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  status?: string;
  updatedAt?: string;
}

export interface Project {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  coverImage?: string;
  images?: string[];
  demoUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  category: string;
  tags: string[];
  order?: number;
  createdAt?: string;
}

/**
 * Lien de démo à afficher, ou null : un « lien de démo » identique au lien du code
 * (dépôt GitHub saisi dans les deux champs) n'est pas une démo et ferait doublon avec « Code ».
 */
export function lienDemo(projet: Project): string | null {
  const demo = (projet.demoUrl ?? '').trim();
  if (!demo) return null;
  return cleAdresse(demo) === cleAdresse(projet.githubUrl ?? '') ? null : demo;
}

// Forme comparable d'une adresse : hôte sans « www. » + chemin sans « / » final ni « .git »,
// sans protocole, paramètres ni ancre, en minuscules (adresse invalide : texte brut nettoyé)
function cleAdresse(url: string): string {
  const texte = url.trim();
  try {
    const u = new URL(texte);
    return (u.host.replace(/^www\./, '') + u.pathname).replace(/(\.git)?\/*$/, '').toLowerCase();
  } catch {
    return texte.replace(/\/+$/, '').toLowerCase();
  }
}

export interface Skill {
  id?: string;
  name: string;
  category: string; // e.g. Frontend, Backend, Database, DevOps, Tools, Design
  level: number; // 0 to 100
  iconUrl?: string;
  featured?: boolean;
  order?: number;
}

export interface Experience {
  id?: string;
  role: string;
  company: string;
  companyUrl?: string;
  location?: string;
  type?: string; // Full-time, Freelance, Internship, Education
  startDate: string;
  endDate?: string;
  current?: boolean;
  description: string;
  skills?: string[];
  order?: number;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  isRead?: boolean;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}
