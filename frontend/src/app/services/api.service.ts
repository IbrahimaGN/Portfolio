import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, catchError, concat, defer, filter, finalize, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { 
  ApiResponse, 
  Profile, 
  Project, 
  Skill, 
  Experience, 
  ContactMessage 
} from '../core/models/portfolio.models';

// --- Cache local des lectures publiques (stale-while-revalidate) ---
// La dernière réponse réussie de chaque GET public est gardée dans localStorage. Changer de format
// d'entrée, ou la forme d'un modèle public (Profile, Project, Skill, Experience) = incrémenter
// VERSION_CACHE : les entrées des versions précédentes sont alors ignorées et supprimées au démarrage.
const PREFIXE_CACHE = 'portfolio-cache:';
const VERSION_CACHE = 1;
const CLE_CACHE = `${PREFIXE_CACHE}v${VERSION_CACHE}:`;
// Durée de vie d'une entrée : au-delà, elle n'est plus affichée (le réseau la remplace toujours, de toute façon)
const DUREE_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

interface EntreeCache<T> {
  v: number; // version du format
  t: number; // date d'enregistrement (ms)
  r: ApiResponse<T>; // réponse de l'API
}

// Toutes les fonctions de stockage tolèrent un localStorage absent, refusé (navigation privée,
// cookies bloqués) ou plein : le site fonctionne alors simplement sans cache.
function supprimerCache(cle: string): void {
  try {
    localStorage.removeItem(cle);
  } catch {
    // stockage indisponible : rien à supprimer
  }
}

// Supprime les entrées du cache dont la clé vérifie `aSupprimer`
function purgerCache(aSupprimer: (cle: string) => boolean): void {
  try {
    const cles: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const cle = localStorage.key(i);
      if (cle?.startsWith(PREFIXE_CACHE) && aSupprimer(cle)) cles.push(cle);
    }
    cles.forEach(supprimerCache);
  } catch {
    // stockage indisponible
  }
}

function lireCache<T>(cle: string): ApiResponse<T> | null {
  try {
    const texte = localStorage.getItem(cle);
    if (!texte) return null;
    const entree = JSON.parse(texte) as EntreeCache<T>;
    const age = Date.now() - entree?.t;
    if (entree?.v === VERSION_CACHE && age >= 0 && age < DUREE_CACHE_MS && entree.r?.success) {
      return entree.r;
    }
  } catch {
    // stockage indisponible ou entrée illisible
  }
  // Entrée périmée, d'un autre format ou illisible : supprimée
  supprimerCache(cle);
  return null;
}

function ecrireCache<T>(cle: string, reponse: ApiResponse<T>): void {
  const entree: EntreeCache<T> = { v: VERSION_CACHE, t: Date.now(), r: reponse };
  const texte = JSON.stringify(entree);
  try {
    localStorage.setItem(cle, texte);
  } catch {
    // Stockage plein : on libère les autres entrées du cache et on réessaie une fois ; sinon on
    // supprime l'ancienne entrée, qui ne correspond plus à la dernière réponse
    purgerCache(autre => autre !== cle);
    try {
      localStorage.setItem(cle, texte);
    } catch {
      supprimerCache(cle);
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient, private auth: AuthService) {
    // Entrées laissées par une version précédente du format
    purgerCache(cle => !cle.startsWith(CLE_CACHE));
  }

  // --- Lectures publiques (pages du site) ---
  // Ces méthodes émettent tout de suite la dernière réponse réussie gardée en cache local, puis la
  // réponse du réseau si elle diffère : elles peuvent donc émettre deux fois. Les abonnés doivent
  // traiter chaque émission (pas de take(1) ni de firstValueFrom, qui ne garderaient que le cache).
  // Si des données du cache ont été émises, une erreur réseau ou une réponse en échec est ignorée :
  // les données restent affichées sans message d'erreur par-dessus. Sans cache, le comportement est
  // celui d'une requête simple (erreur transmise à l'abonné).
  // L'administration n'utilise jamais ces méthodes (getProfile, getProjects… restent sans cache).

  getPublicProfile(): Observable<ApiResponse<Profile>> {
    return this.lireAvecCache<Profile>('/profile');
  }

  getPublicProjects(): Observable<ApiResponse<Project[]>> {
    return this.lireAvecCache<Project[]>('/projects');
  }

  getPublicSkills(): Observable<ApiResponse<Skill[]>> {
    return this.lireAvecCache<Skill[]>('/skills');
  }

  getPublicExperiences(): Observable<ApiResponse<Experience[]>> {
    return this.lireAvecCache<Experience[]>('/experiences');
  }

  // Requêtes publiques en cours, partagées entre les abonnés simultanés (accueil et pied de page
  // demandent tous deux le profil) ; retirées dès la réponse : aucune mémoire au-delà de la requête
  private readonly requetesEnVol = new Map<string, Observable<ApiResponse<unknown>>>();

  private lireAvecCache<T>(chemin: string): Observable<ApiResponse<T>> {
    // defer : le cache est lu à chaque abonnement, pas à la création de l'Observable
    return defer(() => {
      // Session d'administration ouverte : la requête part avec le jeton (intercepteur), jamais en cache
      if (this.sessionOuverte()) return this.http.get<ApiResponse<T>>(`${this.baseUrl}${chemin}`);

      const cle = this.cleCache(chemin);
      const enCache = lireCache<T>(cle);
      const reseauMemorise = this.requetePartagee<T>(chemin, cle);
      if (!enCache) return reseauMemorise;

      const texteCache = JSON.stringify(enCache);
      return concat(
        of(enCache),
        reseauMemorise.pipe(
          // Réponse identique au cache : rien à remplacer ; réponse en échec : le cache reste affiché
          filter(res => res.success && JSON.stringify(res) !== texteCache),
          // Serveur injoignable : les données du cache restent affichées, sans erreur par-dessus
          catchError(() => EMPTY)
        )
      );
    });
  }

  // Un seul appel réseau par chemin à la fois : un abonné arrivé pendant la requête reçoit la même
  // réponse (shareReplay), la réponse réussie est écrite une seule fois dans le cache, puis l'entrée
  // est retirée (finalize) : l'abonné suivant déclenche une nouvelle requête.
  private requetePartagee<T>(chemin: string, cle: string): Observable<ApiResponse<T>> {
    let requete = this.requetesEnVol.get(chemin) as Observable<ApiResponse<T>> | undefined;
    if (!requete) {
      requete = this.http.get<ApiResponse<T>>(`${this.baseUrl}${chemin}`).pipe(
        tap(res => {
          if (res.success) ecrireCache(cle, res);
        }),
        finalize(() => this.requetesEnVol.delete(chemin)),
        shareReplay({ bufferSize: 1, refCount: false })
      );
      this.requetesEnVol.set(chemin, requete);
    }
    return requete;
  }

  // Clé d'une entrée : version du format, adresse de l'API (une API locale et celle de production
  // ne partagent pas leurs réponses), puis chemin
  private cleCache(chemin: string): string {
    return CLE_CACHE + this.baseUrl + chemin;
  }

  private sessionOuverte(): boolean {
    try {
      return !!this.auth.getToken();
    } catch {
      return false;
    }
  }

  // Après une modification dans l'admin, les réponses publiques concernées sont retirées du cache
  // (la revalidation réseau les remplacerait aussi, mais l'ancienne version ne doit pas réapparaître)
  private invaliderCache(chemin: string): void {
    purgerCache(cle => cle.startsWith(this.cleCache(chemin)));
  }

  // --- Profile ---
  getProfile(): Observable<ApiResponse<Profile>> {
    return this.http.get<ApiResponse<Profile>>(`${this.baseUrl}/profile`);
  }

  updateProfile(profileData: Partial<Profile>): Observable<ApiResponse<Profile>> {
    return this.http.put<ApiResponse<Profile>>(`${this.baseUrl}/profile`, profileData).pipe(
      tap(() => this.invaliderCache('/profile'))
    );
  }

  // --- Projects ---
  getProjects(params?: { category?: string; featured?: boolean }): Observable<ApiResponse<Project[]>> {
    let url = `${this.baseUrl}/projects`;
    const queryParams: string[] = [];
    if (params?.category && params.category !== 'Tous') {
      queryParams.push(`category=${encodeURIComponent(params.category)}`);
    }
    if (params?.featured !== undefined) {
      queryParams.push(`featured=${params.featured}`);
    }
    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }
    return this.http.get<ApiResponse<Project[]>>(url);
  }

  getProjectBySlug(slug: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/projects/${slug}`);
  }

  createProject(project: Project): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${this.baseUrl}/projects`, project).pipe(
      tap(() => this.invaliderCache('/projects'))
    );
  }

  updateProject(id: string, project: Partial<Project>): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`, project).pipe(
      tap(() => this.invaliderCache('/projects'))
    );
  }

  deleteProject(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/projects/${id}`).pipe(
      tap(() => this.invaliderCache('/projects'))
    );
  }

  // --- Skills ---
  getSkills(): Observable<ApiResponse<Skill[]>> {
    return this.http.get<ApiResponse<Skill[]>>(`${this.baseUrl}/skills`);
  }

  createSkill(skill: Skill): Observable<ApiResponse<Skill>> {
    return this.http.post<ApiResponse<Skill>>(`${this.baseUrl}/skills`, skill).pipe(
      tap(() => this.invaliderCache('/skills'))
    );
  }

  updateSkill(id: string, skill: Partial<Skill>): Observable<ApiResponse<Skill>> {
    return this.http.put<ApiResponse<Skill>>(`${this.baseUrl}/skills/${id}`, skill).pipe(
      tap(() => this.invaliderCache('/skills'))
    );
  }

  deleteSkill(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/skills/${id}`).pipe(
      tap(() => this.invaliderCache('/skills'))
    );
  }

  // --- Experiences ---
  getExperiences(): Observable<ApiResponse<Experience[]>> {
    return this.http.get<ApiResponse<Experience[]>>(`${this.baseUrl}/experiences`);
  }

  createExperience(exp: Experience): Observable<ApiResponse<Experience>> {
    return this.http.post<ApiResponse<Experience>>(`${this.baseUrl}/experiences`, exp).pipe(
      tap(() => this.invaliderCache('/experiences'))
    );
  }

  updateExperience(id: string, exp: Partial<Experience>): Observable<ApiResponse<Experience>> {
    return this.http.put<ApiResponse<Experience>>(`${this.baseUrl}/experiences/${id}`, exp).pipe(
      tap(() => this.invaliderCache('/experiences'))
    );
  }

  deleteExperience(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/experiences/${id}`).pipe(
      tap(() => this.invaliderCache('/experiences'))
    );
  }

  reorderExperiences(items: { id: string; order: number }[]): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/experiences/reorder`, { items }).pipe(
      tap(() => this.invaliderCache('/experiences'))
    );
  }

  // --- Contact Messages ---
  sendMessage(message: { name: string; email: string; subject?: string; message: string }): Observable<ApiResponse<ContactMessage>> {
    return this.http.post<ApiResponse<ContactMessage>>(`${this.baseUrl}/contact`, message);
  }

  getMessages(): Observable<ApiResponse<ContactMessage[]>> {
    return this.http.get<ApiResponse<ContactMessage[]>>(`${this.baseUrl}/contact`);
  }

  toggleMessageRead(id: string): Observable<ApiResponse<ContactMessage>> {
    return this.http.patch<ApiResponse<ContactMessage>>(`${this.baseUrl}/contact/${id}/read`, {});
  }

  deleteMessage(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/contact/${id}`);
  }

  // --- Cloudinary Uploads ---
  uploadFile(file: File): Observable<{ success: boolean; url: string; public_id?: string; message?: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ success: boolean; url: string; public_id?: string; message?: string }>(
      `${this.baseUrl}/upload`, 
      formData
    );
  }

  // --- Direct File Download (Forces browser to download on local machine) ---
  downloadCv(cvUrl?: string, filename: string = 'CV_Ibrahima_GNINGUE.pdf'): void {
    if (!cvUrl) return;

    // 1. If it's a Cloudinary link, inject the attachment flag
    if (cvUrl.includes('cloudinary.com') && cvUrl.includes('/upload/')) {
      const cleanName = filename.replace(/\.[^/.]+$/, "");
      const downloadUrl = cvUrl.replace('/upload/', `/upload/fl_attachment:${cleanName}/`);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', filename);
      link.setAttribute('target', '_self');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // 2. Fetch blob for direct client-side save without opening a new tab
    fetch(cvUrl)
      .then(response => {
        if (!response.ok) throw new Error('Download error');
        return response.blob();
      })
      .then(blob => {
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      })
      .catch(() => {
        const link = document.createElement('a');
        link.href = cvUrl;
        link.setAttribute('download', filename);
        link.setAttribute('target', '_self');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
  }
}
