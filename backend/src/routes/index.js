import express from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import projectRoutes from './projectRoutes.js';
import skillRoutes from './skillRoutes.js';
import experienceRoutes from './experienceRoutes.js';
import contactRoutes from './contactRoutes.js';
import uploadRoutes from './uploadRoutes.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Bienvenue sur l’API du Portfolio Admin moderne 🚀',
    endpoints: {
      swaggerDocs: 'GET /api-docs',
      health: 'GET /health',
      auth: {
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (Protected)',
        changePassword: 'PUT /api/auth/change-password (Protected)',
      },
      profile: {
        get: 'GET /api/profile',
        update: 'PUT /api/profile (Protected)',
      },
      projects: {
        getAll: 'GET /api/projects',
        getBySlug: 'GET /api/projects/:slug',
        create: 'POST /api/projects (Protected)',
        update: 'PUT /api/projects/:id (Protected)',
        delete: 'DELETE /api/projects/:id (Protected)',
      },
      skills: {
        getAll: 'GET /api/skills',
        create: 'POST /api/skills (Protected)',
        update: 'PUT /api/skills/:id (Protected)',
        delete: 'DELETE /api/skills/:id (Protected)',
      },
      experiences: {
        getAll: 'GET /api/experiences',
        create: 'POST /api/experiences (Protected)',
        update: 'PUT /api/experiences/:id (Protected)',
        delete: 'DELETE /api/experiences/:id (Protected)',
      },
      contact: {
        sendMessage: 'POST /api/contact',
        getAllMessages: 'GET /api/contact (Protected)',
        toggleRead: 'PATCH /api/contact/:id/read (Protected)',
        delete: 'DELETE /api/contact/:id (Protected)',
      },
      upload: {
        single: 'POST /api/upload (Protected)',
        multiple: 'POST /api/upload/multiple (Protected)',
      },
    },
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/projects', projectRoutes);
router.use('/skills', skillRoutes);
router.use('/experiences', experienceRoutes);
router.use('/contact', contactRoutes);
router.use('/upload', uploadRoutes);

export default router;
