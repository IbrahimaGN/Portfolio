import prisma from '../config/db.js';

const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// @desc Obtenir tous les projets
// @route GET /api/projects
// @access Public
export const getProjects = async (req, res, next) => {
  try {
    const { category, featured } = req.query;

    const where = {};
    if (category) where.category = category;
    if (featured !== undefined) where.featured = featured === 'true';

    const projects = await prisma.project.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Obtenir un projet par slug
// @route GET /api/projects/:slug
// @access Public
export const getProjectBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const project = await prisma.project.findUnique({
      where: { slug },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projet non trouvé.',
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Créer un nouveau projet
// @route POST /api/projects
// @access Private (Admin)
export const createProject = async (req, res, next) => {
  try {
    const {
      title,
      summary,
      description,
      coverImage,
      images,
      demoUrl,
      githubUrl,
      featured,
      category,
      tags,
      order,
    } = req.body;

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: 'Le titre et le résumé du projet sont obligatoires.',
      });
    }

    let slug = generateSlug(title);
    const existingSlug = await prisma.project.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const project = await prisma.project.create({
      data: {
        title,
        slug,
        summary,
        description,
        coverImage,
        images: images || [],
        demoUrl,
        githubUrl,
        featured: featured || false,
        category: category || 'Web',
        tags: tags || [],
        order: order !== undefined ? parseInt(order, 10) : 0,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Projet créé avec succès',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mettre à jour un projet
// @route PUT /api/projects/:id
// @access Private (Admin)
export const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      summary,
      description,
      coverImage,
      images,
      demoUrl,
      githubUrl,
      featured,
      category,
      tags,
      order,
    } = req.body;

    const existingProject = await prisma.project.findUnique({ where: { id } });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: 'Projet non trouvé.',
      });
    }

    let slug = existingProject.slug;
    if (title && title !== existingProject.title) {
      slug = generateSlug(title);
      const slugCheck = await prisma.project.findFirst({
        where: { slug, NOT: { id } },
      });
      if (slugCheck) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        title,
        slug,
        summary,
        description,
        coverImage,
        images,
        demoUrl,
        githubUrl,
        featured,
        category,
        tags,
        order: order !== undefined ? parseInt(order, 10) : undefined,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Projet mis à jour avec succès',
      data: updatedProject,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Supprimer un projet
// @route DELETE /api/projects/:id
// @access Private (Admin)
export const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingProject = await prisma.project.findUnique({ where: { id } });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: 'Projet non trouvé.',
      });
    }

    await prisma.project.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: 'Projet supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};
