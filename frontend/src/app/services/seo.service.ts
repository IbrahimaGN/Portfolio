import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot } from '@angular/router';

// Adresse publique du site : sert aux liens canoniques et aux aperçus de partage (Open Graph).
// À modifier ici, dans index.html, robots.txt et sitemap.xml en cas de nom de domaine personnalisé.
export const URL_SITE = 'https://ibrahima-devdata.vercel.app';

const DESCRIPTION_PAR_DEFAUT =
  'Ibrahima GNINGUE, data analyst et développeur full stack à Dakar. Tableaux de bord Power BI, ' +
  'pipelines de données et applications web : projets, compétences, parcours et contact.';

/**
 * Met à jour, à chaque navigation, les balises lues par les moteurs de recherche et les aperçus de partage :
 * description, lien canonique, Open Graph et consigne d'indexation (l'administration n'est jamais indexée).
 * La description d'une page vient de `data.description` dans la définition de sa route.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(private meta: Meta, @Inject(DOCUMENT) private document: Document) {}

  /** `adresseInconnue` : l'adresse demandée n'existe pas (redirigée vers l'accueil par la route « ** »). */
  mettreAJour(url: string, racine: ActivatedRouteSnapshot, estAdmin: boolean, adresseInconnue = false): void {
    const description = this.donneeLaPlusProfonde(racine, 'description') ?? DESCRIPTION_PAR_DEFAUT;
    // Sans paramètres (?…, ;…) ni ancre : une seule adresse par page
    const chemin = url.split(/[?#;]/)[0] || '/';
    const adresse = URL_SITE + (chemin === '/' ? '/' : chemin);

    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:description', content: description });
    // Titre lu sur la route (document.title n'est pas encore à jour au moment de NavigationEnd)
    let titre: string | undefined;
    for (let r: ActivatedRouteSnapshot | null = racine; r; r = r.firstChild) {
      if (r.title) titre = r.title;
    }
    this.meta.updateTag({ property: 'og:title', content: titre ?? this.document.title });
    this.meta.updateTag({ property: 'og:url', content: adresse });
    this.meta.updateTag({ name: 'robots', content: estAdmin || adresseInconnue ? 'noindex, nofollow' : 'index, follow' });
    this.lienCanonique().setAttribute('href', adresse);
  }

  private donneeLaPlusProfonde(route: ActivatedRouteSnapshot, cle: string): string | undefined {
    let valeur: string | undefined;
    for (let r: ActivatedRouteSnapshot | null = route; r; r = r.firstChild) {
      if (typeof r.data?.[cle] === 'string') valeur = r.data[cle];
    }
    return valeur;
  }

  private lienCanonique(): HTMLLinkElement {
    let lien = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!lien) {
      lien = this.document.createElement('link');
      lien.setAttribute('rel', 'canonical');
      this.document.head.appendChild(lien);
    }
    return lien;
  }
}
