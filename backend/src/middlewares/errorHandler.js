// Détermine le statut HTTP et le message à renvoyer selon le type d'erreur
const analyserErreur = (err, res) => {
  // Le statut d'un SDK externe (ex. http_code de Cloudinary) n'est jamais relayé : upload.js le convertit
  let statusCode = err.status || err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'Erreur interne du serveur';

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'JSON invalide.';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Le corps de la requête est trop volumineux.';
  } else if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      message = 'Fichier trop volumineux (10 Mo maximum).';
    } else {
      statusCode = 400;
      message = `Téléversement refusé (${err.code}).`;
    }
  } else if (err.code === 'P2002') {
    statusCode = 409;
    message = 'Une ressource avec cette valeur existe déjà.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Ressource introuvable.';
  } else if (err.code === 'P2003' || err.code === 'P2023') {
    statusCode = 400;
    message = 'Données invalides.';
  } else if (err.name === 'PrismaClientValidationError') {
    statusCode = 400;
    message = 'Données invalides.';
  }

  // Garde-fou : un gestionnaire d'erreurs ne renvoie jamais un statut de succès
  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  return { statusCode, message };
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const enProduction = process.env.NODE_ENV === 'production';
  const { statusCode, message } = analyserErreur(err, res);

  // Journalisation limitée (ni corps de requête ni objet d'erreur complet) ;
  // les erreurs client (4xx) restent en avertissement pour ne pas noyer les vraies erreurs serveur
  const resume = {
    status: statusCode,
    name: err.name,
    code: err.code,
    message: err.message,
    route: `${req.method} ${req.originalUrl}`,
  };
  if (statusCode >= 500) {
    console.error('Erreur Serveur:', resume);
  } else {
    console.warn('Requête refusée:', resume);
  }

  res.status(statusCode).json({
    success: false,
    // En production, un message 5xx est masqué sauf s'il a été rédigé pour le client (err.expose)
    message: enProduction && statusCode >= 500 && err.expose !== true ? 'Erreur interne du serveur.' : message,
    stack: enProduction ? undefined : err.stack,
  });
};
