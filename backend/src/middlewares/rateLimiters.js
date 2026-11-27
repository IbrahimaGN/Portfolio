import rateLimit from 'express-rate-limit';

// Limiteur de la connexion admin : 10 tentatives échouées par IP sur 15 minutes
// (les connexions réussies ne sont pas comptabilisées)
export const limiteurLogin = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de tentatives de connexion depuis cette IP. Veuillez réessayer dans 15 minutes.',
  },
});

// Limiteur du formulaire de contact public : 5 envois par IP et par heure
export const limiteurContact = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de messages envoyés depuis cette IP. Veuillez réessayer dans une heure.',
  },
});
