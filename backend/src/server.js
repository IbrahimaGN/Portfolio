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

// Security Middlewares (désactivation de la CSP stricte sur /api-docs pour Swagger UI)
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
// CORS configuration: allow single or multiple client origins via env.
const rawClient = process.env.CLIENT_URL || process.env.CLIENT_URLS || '';
const allowedOrigins = rawClient.split(',').map(s => s.trim()).filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // allow non-browser requests (e.g., server-to-server, curl)
      if (!origin) return callback(null, true);
      // if no origins configured, allow all (useful for quick dev)
      if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('CORS policy: origin not allowed'));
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

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Documentation Interactive Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root & Health Check Routes
app.get('/', (req, res) => {
  res.redirect('/api');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Portfolio Backend API est fonctionnelle',
    timestamp: new Date().toISOString(),
  });
});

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
  console.log(`📚 Documentation Swagger : http://localhost:${PORT}/api-docs`);
});
