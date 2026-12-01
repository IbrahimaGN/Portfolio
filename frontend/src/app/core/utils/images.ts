// Images responsives : variantes d'une même image à plusieurs largeurs (srcset), pour les hébergeurs
// qui redimensionnent à la volée. Fonctions pures, sans Angular : testables telles quelles.

/** Largeurs proposées au navigateur (pixels réels), du mobile au desktop en haute densité */
export const LARGEURS_IMAGES: readonly number[] = [320, 480, 640, 960];

/** Largeur de l'image `src` de secours (navigateur qui ignorerait srcset) */
export const LARGEUR_PAR_DEFAUT = 640;

/**
 * Largeur affichée du visuel d'une carte de la grille (.grille-cartes de styles.scss) :
 * conteneur moins ses gouttières, puis la carte moins son retrait (2 × 24px) et ses bordures (2px).
 * - moins de 640px : une colonne, gouttières de 16px → 100vw − 32 − 50
 * - 640 à 1023px : deux colonnes, gouttières de 24px, espace de 24px → (100vw − 72) / 2 − 50
 * - 1024px et plus : trois colonnes, deux espaces de 24px → (100vw − 96) / 3 − 50, plafonné
 *   à 308px au-delà de la largeur de page (1120px + gouttières)
 */
export const TAILLES_CARTE =
  '(max-width: 639px) calc(100vw - 82px), (max-width: 1023px) calc(50vw - 86px), (max-width: 1167px) calc(33.3vw - 82px), 308px';

/**
 * Image de couverture de la modale de détail : <dialog> avec 16px de marge (24px dès 640px),
 * fenêtre de 760px au plus, retrait de 16px (32px dès 640px) et bordures de 1px.
 */
export const TAILLES_MODALE =
  '(max-width: 639px) calc(100vw - 66px), (max-width: 807px) calc(100vw - 114px), 694px';

/**
 * Galerie de la modale : grille repeat(auto-fill, minmax(200px, 1fr)), espace de 12px, dans la largeur
 * utile de la modale (C = 100vw − 66 sous 640px, puis min(100vw − 114, 694)) ; n colonnes tant que
 * C ≥ 212n − 12, chacune large de (C − 12(n − 1)) / n :
 * - jusqu'à 477px : une colonne (C < 412) → 100vw − 66
 * - 478 à 639px : deux colonnes → (100vw − 78) / 2
 * - 640 à 737px : deux colonnes → (100vw − 126) / 2
 * - 738 à 807px : trois colonnes (C ≥ 624) → (100vw − 138) / 3
 * - 808px et plus : trois colonnes dans 694px → 223,3px
 */
export const TAILLES_GALERIE =
  '(max-width: 477px) calc(100vw - 66px), (max-width: 639px) calc(50vw - 39px), (max-width: 737px) calc(50vw - 63px), (max-width: 807px) calc(33.33vw - 46px), 224px';

/** Photo de l'accueil : 200px sous 768px, 240px jusqu'à 1023px, 320px au-delà (home.component.scss) */
export const TAILLES_PHOTO = '(max-width: 767px) 200px, (max-width: 1023px) 240px, 320px';

/** Largeurs proposées pour la photo (1x à 2x des trois tailles affichées) */
export const LARGEURS_PHOTO: readonly number[] = [200, 320, 480, 640];

/** Source et variantes d'une image ; srcset vaut null si l'hébergeur n'est pas reconnu */
export interface ImageResponsive {
  src: string;
  srcset: string | null;
}

// Segment de transformation Cloudinary déjà présent après /upload/ (« w_800,c_fill », « t_vignette »…)
const TRANSFORMATION_CLOUDINARY = /^[a-z]{1,3}_[^,/]+(,[a-z]{1,3}_[^,/]+)*$/;
// Formats laissés tels quels : vectoriel (déjà net à toute taille), document, image animée
const FORMATS_NON_REDIMENSIONNES = /\.(svg|pdf|gif)$/i;

/**
 * Adresse de l'image redimensionnée à `largeur` pixels, ou null si l'hébergeur n'est pas reconnu
 * (l'adresse d'origine est alors utilisée telle quelle) :
 * - images.unsplash.com : le paramètre `w` est réécrit (ajouté s'il manque), `h` suit la même
 *   proportion s'il est présent, `auto=format` est ajouté s'il manque (WebP/AVIF) et `dpr` est retiré
 *   (la densité est déjà portée par la largeur choisie) ; les autres paramètres (fit, q…) sont gardés ;
 * - res.cloudinary.com/…/image/upload/ : la transformation `w_XXX,c_limit,f_auto,q_auto` est insérée
 *   après /upload/ (c_limit : jamais d'agrandissement), sauf si l'adresse porte déjà une transformation
 *   ou désigne un fichier .svg, .pdf ou .gif.
 */
export function urlRedimensionnee(url: string | null | undefined, largeur: number): string | null {
  const texte = (url ?? '').trim();
  if (!texte) return null;

  let adresse: URL;
  try {
    adresse = new URL(texte);
  } catch {
    return null; // adresse relative ou invalide
  }
  if (adresse.protocol !== 'https:' && adresse.protocol !== 'http:') return null;

  if (adresse.hostname === 'images.unsplash.com') {
    const params = adresse.searchParams;
    const ancienneLargeur = Number(params.get('w'));
    const hauteur = Number(params.get('h'));
    if (hauteur > 0 && ancienneLargeur > 0) {
      params.set('h', String(Math.round(hauteur * largeur / ancienneLargeur)));
    }
    params.set('w', String(largeur));
    params.delete('dpr');
    if (!params.has('auto')) params.set('auto', 'format');
    return adresse.toString();
  }

  if (adresse.hostname === 'res.cloudinary.com') {
    const repere = '/image/upload/';
    const position = adresse.pathname.indexOf(repere);
    if (position === -1) return null; // vidéo, fichier brut ou image « fetch » : laissés tels quels
    if (FORMATS_NON_REDIMENSIONNES.test(adresse.pathname)) return null;
    const debut = position + repere.length;
    const premierSegment = adresse.pathname.slice(debut).split('/')[0];
    if (TRANSFORMATION_CLOUDINARY.test(premierSegment)) return null;
    adresse.pathname =
      adresse.pathname.slice(0, debut) + `w_${largeur},c_limit,f_auto,q_auto/` + adresse.pathname.slice(debut);
    return adresse.toString();
  }

  return null;
}

/**
 * Attributs src et srcset d'une image. Hébergeur non reconnu : src d'origine et srcset null
 * (l'attribut n'est alors pas posé).
 */
export function imageResponsive(
  url: string | null | undefined,
  largeurs: readonly number[] = LARGEURS_IMAGES,
  largeurParDefaut: number = LARGEUR_PAR_DEFAUT
): ImageResponsive {
  const origine = (url ?? '').trim();
  const variantes = largeurs
    .map(largeur => ({ largeur, adresse: urlRedimensionnee(origine, largeur) }))
    .filter((v): v is { largeur: number; adresse: string } => v.adresse !== null);

  if (!variantes.length) return { src: origine, srcset: null };

  return {
    src: urlRedimensionnee(origine, largeurParDefaut) ?? origine,
    srcset: variantes.map(v => `${v.adresse} ${v.largeur}w`).join(', ')
  };
}
