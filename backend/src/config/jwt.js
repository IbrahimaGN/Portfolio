import jwt from 'jsonwebtoken';

const LONGUEUR_MIN_SECRET = 32;

// Les variables d'environnement sont lues au moment de l'appel (et non au chargement du module)
// pour ne pas dépendre de l'ordre d'évaluation des imports ES.
const lireSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < LONGUEUR_MIN_SECRET) {
    throw new Error(
      `Configuration JWT invalide : la variable d'environnement JWT_SECRET est absente ou fait moins de ${LONGUEUR_MIN_SECRET} caractères.`
    );
  }
  // Refuse les valeurs d'exemple publiques (actuelle et anciennes, visibles dans l'historique git)
  const valeursExemple = ['a_remplacer', 'super_secret', 'change_in_production'];
  if (valeursExemple.some((motif) => secret.includes(motif))) {
    throw new Error(
      "Configuration JWT invalide : JWT_SECRET contient une valeur d'exemple publique. Générez-en une avec : node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
    );
  }
  return secret;
};

// Vérifie la configuration JWT au démarrage du serveur (lève une erreur si le secret est absent ou trop court)
export const verifierConfigurationJwt = () => {
  lireSecret();
};

// Signe un jeton JWT avec le secret et la durée de validité configurés
export const signerJeton = (payload) => {
  return jwt.sign(payload, lireSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

// Vérifie un jeton JWT et renvoie son contenu décodé (lève une erreur si invalide ou expiré)
export const verifierJeton = (token) => {
  return jwt.verify(token, lireSecret(), { algorithms: ['HS256'] });
};
