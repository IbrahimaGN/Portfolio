import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import routes from './routes/index.js';
import swaggerSpec from './config/swagger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { verifierConfigurationJwt } from './config/jwt.js';

const app = express();
const PORT = process.env.PORT || 5000;
const enProduction = process.env.NODE_ENV === 'production';
const swaggerActif = !enProduction || process.env.SWAGGER_ENABLED === 'true';

// Nombre de proxys devant l'API (Render : 1 par défaut, ajustable via TRUST_PROXY sans changer le code).
// Nécessaire pour que les limiteurs voient la vraie IP du visiteur (vérifiable via GET /health → "ip").
const sautsProxy = Number.parseInt(process.env.TRUST_PROXY ?? '1', 10);
app.set('trust proxy', Number.isInteger(sautsProxy) && sautsProxy >= 0 ? sautsProxy : 1);

// Security Middlewares : helmet par défaut (avec CSP) partout, CSP désactivée uniquement pour Swagger UI
const helmetParDefaut = helmet();
const helmetDocumentation = helmet({ contentSecurityPolicy: false });
app.use((req, res, next) => {
  const middleware = req.path.startsWith('/api-docs') ? helmetDocumentation : helmetParDefaut;
  middleware(req, res, next);
});

// CORS configuration : CLIENT_URL et CLIENT_URLS sont fusionnées (origines séparées par des virgules)
const allowedOrigins = [
  ...new Set(
    [process.env.CLIENT_URL, process.env.CLIENT_URLS]
      .filter(Boolean)
      .join(',')
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, '')) // une origine n'a jamais de "/" final
      .filter(Boolean)
  ),
];

if (enProduction && allowedOrigins.length === 0) {
  console.warn(
    '⚠️  Aucune origine CORS configurée (CLIENT_URL / CLIENT_URLS) : toutes les requêtes navigateur cross-origin seront refusées.'
  );
}

app.use(
  cors({
    origin: function (origin, callback) {
      // allow non-browser requests (e.g., server-to-server, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true);
      // si aucune origine n'est configurée : tout autoriser en développement uniquement
      if (allowedOrigins.length === 0 && !enProduction) return callback(null, true);
      const erreurCors = new Error('Origine non autorisée par la politique CORS.');
      erreurCors.status = 403;
      return callback(erreurCors);
    },
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // max 200 requêtes par fenêtre
  message: {
    success: false,
    message: 'Trop de requêtes effectuées depuis cette IP, veuillez réessayer plus tard.',
  },
});
app.use('/api', limiter);

// Body Parser (les fichiers passent par Multer en multipart et ne sont pas concernés par cette limite)
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Documentation Interactive Swagger UI (désactivée en production sauf si SWAGGER_ENABLED=true)
if (swaggerActif) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// Root & Health Check Routes
app.get('/', (req, res) => {
  res.redirect('/api');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Portfolio Backend API est fonctionnelle',
    // IP vue par l'API (celle de l'appelant) : permet de vérifier le réglage TRUST_PROXY derrière Render
    ip: req.ip,
    timestamp: new Date().toISOString(),
    ...(req.query.diag === 'proxy' ? { diagnosticProxy: diagnostiquerProxy(req) } : {}),
  });
});

// TEMPORAIRE : décrit la chaîne X-Forwarded-For (IP masquées) pour régler TRUST_PROXY, à retirer ensuite
function diagnostiquerProxy(req) {
  const masquer = (ip) => ip.replace(/^(\d+\.\d+)\.\d+\.\d+$/, '$1.x.x').replace(/^([0-9a-f]+:[0-9a-f]+):.*$/i, '$1:…');
  const estPrivee = (ip) => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|f[cd][0-9a-f]{2}:|fe80:)/i.test(ip);
  const chaine = String(req.headers['x-forwarded-for'] || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    trustProxy: app.get('trust proxy'),
    xForwardedFor: chaine.map((ip, i) => ({ position: i, ip: masquer(ip), privee: estPrivee(ip) })),
    socket: { ip: masquer(req.socket.remoteAddress || ''), privee: estPrivee(req.socket.remoteAddress || '') },
    entetes: ['cf-connecting-ip', 'true-client-ip', 'x-real-ip'].reduce((acc, nom) => {
      const valeur = req.headers[nom];
      acc[nom] = valeur ? { ip: masquer(String(valeur)), positionDansXff: chaine.indexOf(String(valeur)) } : null;
      return acc;
    }, {}),
  };
}

// API Routes
app.use('/api', routes);

// Middleware de gestion d'erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route non trouvée - ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use(errorHandler);

// Refus de démarrer sans secret JWT suffisamment fort
try {
  verifierConfigurationJwt();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré en mode ${process.env.NODE_ENV || 'development'} sur le port ${PORT}`);
  console.log(`📡 URL API : http://localhost:${PORT}/api`);
  if (swaggerActif) {
    console.log(`📚 Documentation Swagger : http://localhost:${PORT}/api-docs`);
  }
});
