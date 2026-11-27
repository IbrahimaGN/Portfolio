import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Portfolio & Admin API',
      version: '1.0.0',
      description: 'API RESTful complète pour la gestion dynamique du Portfolio Moderne et du Panneau d’Administration.',
      contact: {
        name: 'Portfolio Support',
      },
    },
    servers: [
      {
        // URL relative : la documentation cible le serveur qui la sert (ou API_PUBLIC_URL si définie)
        url: process.env.API_PUBLIC_URL || '/',
        description: 'Serveur courant',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Entrez votre jeton JWT sous la forme : Bearer <votre_token>',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '40b59ccf-cc89-4ca7-a6a2-a32197235dbc' },
            name: { type: 'string', example: 'Portfolio Admin' },
            email: { type: 'string', example: 'utilisateur@example.com' },
            role: { type: 'string', example: 'ADMIN' },
          },
        },
        Profile: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            fullName: { type: 'string', example: 'Alexandre Dupont' },
            title: { type: 'string', example: 'Développeur Full Stack' },
            bio: { type: 'string', example: 'Passionné par le développement web moderne.' },
            avatarUrl: { type: 'string', example: 'https://res.cloudinary.com/demo/image/upload/v1/avatar.jpg' },
            cvUrl: { type: 'string', example: 'https://res.cloudinary.com/demo/image/upload/v1/cv.pdf' },
            email: { type: 'string', example: 'contact@example.com' },
            phone: { type: 'string', example: '+33 6 12 34 56 78' },
            location: { type: 'string', example: 'Paris, France' },
            githubUrl: { type: 'string', example: 'https://github.com' },
            linkedinUrl: { type: 'string', example: 'https://linkedin.com' },
            twitterUrl: { type: 'string', example: 'https://twitter.com' },
            status: { type: 'string', example: 'Disponible pour de nouvelles opportunités' },
          },
        },
        Project: {
          type: 'object',
          required: ['title', 'summary'],
          properties: {
            id: { type: 'string' },
            title: { type: 'string', example: 'Plateforme E-Commerce Next.js' },
            slug: { type: 'string', example: 'plateforme-e-commerce-nextjs' },
            summary: { type: 'string', example: 'Une application e-commerce ultra-rapide' },
            description: { type: 'string', example: 'Description complète du projet...' },
            coverImage: { type: 'string', example: 'https://images.unsplash.com/photo-1557821552' },
            images: { type: 'array', items: { type: 'string' } },
            demoUrl: { type: 'string', example: 'https://demo.example.com' },
            githubUrl: { type: 'string', example: 'https://github.com/user/repo' },
            featured: { type: 'boolean', example: true },
            category: { type: 'string', example: 'Web App' },
            tags: { type: 'array', items: { type: 'string' }, example: ['React', 'Node.js', 'PostgreSQL'] },
            order: { type: 'integer', example: 1 },
          },
        },
        Skill: {
          type: 'object',
          required: ['name', 'category'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string', example: 'React / Next.js' },
            category: { type: 'string', example: 'Frontend' },
            level: { type: 'integer', example: 90 },
            iconUrl: { type: 'string', example: 'https://res.cloudinary.com/demo/image/upload/v1/react.svg' },
            featured: { type: 'boolean', example: true },
            order: { type: 'integer', example: 1 },
          },
        },
        Experience: {
          type: 'object',
          required: ['role', 'company', 'startDate', 'description'],
          properties: {
            id: { type: 'string' },
            role: { type: 'string', example: 'Développeur Lead Full Stack' },
            company: { type: 'string', example: 'Tech Solutions' },
            companyUrl: { type: 'string', example: 'https://company.com' },
            location: { type: 'string', example: 'Paris, France' },
            type: { type: 'string', example: 'Full-time' },
            startDate: { type: 'string', example: '2023-01' },
            endDate: { type: 'string', example: 'Present' },
            current: { type: 'boolean', example: true },
            description: { type: 'string', example: 'Développement d’applications web réactives.' },
            skills: { type: 'array', items: { type: 'string' }, example: ['React', 'Express', 'Docker'] },
            order: { type: 'integer', example: 1 },
          },
        },
        ContactMessage: {
          type: 'object',
          required: ['name', 'email', 'message'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string', example: 'Jean Dupont' },
            email: { type: 'string', example: 'jean.dupont@example.com' },
            subject: { type: 'string', example: 'Demande de devis projet' },
            message: { type: 'string', example: 'Bonjour, je souhaiterais réaliser un site web...' },
            isRead: { type: 'boolean', example: false },
            createdAt: { type: 'string', example: '2026-08-13T09:00:00.000Z' },
          },
        },
      },
    },
    paths: {
      '/health': {
        get: {
          summary: 'Vérification de santé de l’API',
          tags: ['System'],
          responses: {
            200: { description: 'API en ligne et opérationnelle' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          summary: 'Connexion Administrateur',
          tags: ['Authentification'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'utilisateur@example.com' },
                    password: { type: 'string', example: 'votre_mot_de_passe' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Connexion réussie, renvoie le token JWT' },
            401: { description: 'Identifiants invalides' },
          },
        },
      },
      '/api/auth/me': {
        get: {
          summary: 'Obtenir les données de l’admin connecté',
          tags: ['Authentification'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Informations de l’administrateur' },
            401: { description: 'Jeton invalide ou non fourni' },
          },
        },
      },
      '/api/auth/change-password': {
        put: {
          summary: 'Modifier le mot de passe admin',
          tags: ['Authentification'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['currentPassword', 'newPassword'],
                  properties: {
                    currentPassword: { type: 'string' },
                    newPassword: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Mot de passe mis à jour avec succès' },
          },
        },
      },
      '/api/profile': {
        get: {
          summary: 'Récupérer le profil public',
          tags: ['Profil'],
          responses: {
            200: { description: 'Données du profil' },
          },
        },
        put: {
          summary: 'Créer ou mettre à jour le profil (Admin)',
          tags: ['Profil'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Profile' },
              },
            },
          },
          responses: {
            200: { description: 'Profil mis à jour avec succès' },
          },
        },
      },
      '/api/projects': {
        get: {
          summary: 'Obtenir tous les projets',
          tags: ['Projets'],
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Filtrer par catégorie' },
            { name: 'featured', in: 'query', schema: { type: 'boolean' }, description: 'Filtrer par statut "à la une"' },
          ],
          responses: {
            200: { description: 'Liste des projets' },
          },
        },
        post: {
          summary: 'Créer un nouveau projet (Admin)',
          tags: ['Projets'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Project' },
              },
            },
          },
          responses: {
            201: { description: 'Projet créé avec succès' },
          },
        },
      },
      '/api/projects/{slug}': {
        get: {
          summary: 'Obtenir un projet par son slug',
          tags: ['Projets'],
          parameters: [
            { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'Détails du projet' },
            404: { description: 'Projet non trouvé' },
          },
        },
      },
      '/api/projects/{id}': {
        put: {
          summary: 'Mettre à jour un projet (Admin)',
          tags: ['Projets'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Project' },
              },
            },
          },
          responses: {
            200: { description: 'Projet mis à jour avec succès' },
          },
        },
        delete: {
          summary: 'Supprimer un projet (Admin)',
          tags: ['Projets'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'Projet supprimé avec succès' },
          },
        },
      },
      '/api/skills': {
        get: {
          summary: 'Obtenir toutes les compétences',
          tags: ['Compétences'],
          responses: {
            200: { description: 'Liste des compétences' },
          },
        },
        post: {
          summary: 'Créer une compétence (Admin)',
          tags: ['Compétences'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Skill' },
              },
            },
          },
          responses: {
            201: { description: 'Compétence créée' },
          },
        },
      },
      '/api/skills/{id}': {
        put: {
          summary: 'Mettre à jour une compétence (Admin)',
          tags: ['Compétences'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Skill' } } },
          },
          responses: { 200: { description: 'Compétence mise à jour' } },
        },
        delete: {
          summary: 'Supprimer une compétence (Admin)',
          tags: ['Compétences'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Compétence supprimée' } },
        },
      },
      '/api/experiences': {
        get: {
          summary: 'Obtenir toutes les expériences',
          tags: ['Expériences'],
          responses: { 200: { description: 'Liste des expériences' } },
        },
        post: {
          summary: 'Créer une expérience (Admin)',
          tags: ['Expériences'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Experience' } } },
          },
          responses: { 201: { description: 'Expérience créée' } },
        },
      },
      '/api/experiences/{id}': {
        put: {
          summary: 'Mettre à jour une expérience (Admin)',
          tags: ['Expériences'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Experience' } } },
          },
          responses: { 200: { description: 'Expérience mise à jour' } },
        },
        delete: {
          summary: 'Supprimer une expérience (Admin)',
          tags: ['Expériences'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Expérience supprimée' } },
        },
      },
      '/api/contact': {
        post: {
          summary: 'Envoyer un message de contact (Public)',
          tags: ['Contact'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ContactMessage' },
              },
            },
          },
          responses: { 201: { description: 'Message envoyé avec succès' } },
        },
        get: {
          summary: 'Obtenir tous les messages reçus (Admin)',
          tags: ['Contact'],
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Liste des messages reçus' } },
        },
      },
      '/api/contact/{id}/read': {
        patch: {
          summary: 'Basculer le statut lu/non lu d’un message (Admin)',
          tags: ['Contact'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Statut du message mis à jour' } },
        },
      },
      '/api/contact/{id}': {
        delete: {
          summary: 'Supprimer un message (Admin)',
          tags: ['Contact'],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Message supprimé' } },
        },
      },
      '/api/upload': {
        post: {
          summary: 'Téléverser une image ou document sur Cloudinary (Admin)',
          tags: ['Upload / Médias'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    file: { type: 'string', format: 'binary', description: 'Fichier image ou PDF' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Fichier téléversé avec l’URL Cloudinary retournée' } },
        },
      },
      '/api/upload/multiple': {
        post: {
          summary: 'Téléverser plusieurs fichiers sur Cloudinary (Admin)',
          tags: ['Upload / Médias'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    files: {
                      type: 'array',
                      items: { type: 'string', format: 'binary' },
                      description: 'Jusqu’à 10 fichiers',
                    },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Fichiers téléversés' } },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
