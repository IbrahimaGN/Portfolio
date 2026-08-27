import prisma from '../config/db.js';

// @desc Obtenir toutes les expériences
// @route GET /api/experiences
// @access Public
export const getExperiences = async (req, res, next) => {
  try {
    const experiences = await prisma.experience.findMany({
      orderBy: [
        { order: 'asc' },
        { current: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return res.status(200).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Réorganiser l'ordre des expériences
// @route PUT /api/experiences/reorder
// @access Private (Admin)
export const reorderExperiences = async (req, res, next) => {
  try {
    const { items } = req.body; // Array de { id, order }

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Le corps de la requête doit contenir un tableau "items" avec { id, order }.',
      });
    }

    const updates = items.map((item) =>
      prisma.experience.update({
        where: { id: item.id },
        data: { order: parseInt(item.order, 10) },
      })
    );

    await prisma.$transaction(updates);

    return res.status(200).json({
      success: true,
      message: 'Ordre des expériences réorganisé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Créer une expérience
// @route POST /api/experiences
// @access Private (Admin)
export const createExperience = async (req, res, next) => {
  try {
    const {
      role,
      company,
      companyUrl,
      location,
      type,
      startDate,
      endDate,
      current,
      description,
      skills,
      order,
    } = req.body;

    if (!role || !company || !startDate || !description) {
      return res.status(400).json({
        success: false,
        message: 'Le poste, l’entreprise, la date de début et la description sont obligatoires.',
      });
    }

    // Calculer le prochain ordre si non spécifié
    let nextOrder = 0;
    if (order !== undefined) {
      nextOrder = parseInt(order, 10);
    } else {
      const maxOrderExp = await prisma.experience.findFirst({
        orderBy: { order: 'desc' },
      });
      nextOrder = maxOrderExp ? (maxOrderExp.order + 1) : 1;
    }

    const experience = await prisma.experience.create({
      data: {
        role,
        company,
        companyUrl,
        location,
        type: type || 'Full-time',
        startDate,
        endDate: current ? null : endDate,
        current: current || false,
        description,
        skills: skills || [],
        order: nextOrder,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Expérience créée avec succès',
      data: experience,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mettre à jour une expérience
// @route PUT /api/experiences/:id
// @access Private (Admin)
export const updateExperience = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      role,
      company,
      companyUrl,
      location,
      type,
      startDate,
      endDate,
      current,
      description,
      skills,
      order,
    } = req.body;

    const existingExperience = await prisma.experience.findUnique({ where: { id } });

    if (!existingExperience) {
      return res.status(404).json({
        success: false,
        message: 'Expérience non trouvée.',
      });
    }

    const updatedExperience = await prisma.experience.update({
      where: { id },
      data: {
        role,
        company,
        companyUrl,
        location,
        type,
        startDate,
        endDate: current ? null : endDate,
        current,
        description,
        skills,
        order: order !== undefined ? parseInt(order, 10) : undefined,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Expérience mise à jour avec succès',
      data: updatedExperience,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Supprimer une expérience
// @route DELETE /api/experiences/:id
// @access Private (Admin)
export const deleteExperience = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingExperience = await prisma.experience.findUnique({ where: { id } });

    if (!existingExperience) {
      return res.status(404).json({
        success: false,
        message: 'Expérience non trouvée.',
      });
    }

    await prisma.experience.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: 'Expérience supprimée avec succès',
    });
  } catch (error) {
    next(error);
  }
};
