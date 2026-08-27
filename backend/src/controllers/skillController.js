import prisma from '../config/db.js';

// @desc Obtenir toutes les compétences
// @route GET /api/skills
// @access Public
export const getSkills = async (req, res, next) => {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: [
        { category: 'asc' },
        { order: 'asc' },
        { level: 'desc' },
      ],
    });

    return res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Créer une compétence
// @route POST /api/skills
// @access Private (Admin)
export const createSkill = async (req, res, next) => {
  try {
    const { name, category, level, iconUrl, featured, order } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Le nom et la catégorie de la compétence sont requis.',
      });
    }

    const skill = await prisma.skill.create({
      data: {
        name,
        category,
        level: level !== undefined ? parseInt(level, 10) : 80,
        iconUrl,
        featured: featured || false,
        order: order !== undefined ? parseInt(order, 10) : 0,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Compétence créée avec succès',
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mettre à jour une compétence
// @route PUT /api/skills/:id
// @access Private (Admin)
export const updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, category, level, iconUrl, featured, order } = req.body;

    const existingSkill = await prisma.skill.findUnique({ where: { id } });

    if (!existingSkill) {
      return res.status(404).json({
        success: false,
        message: 'Compétence non trouvée.',
      });
    }

    const updatedSkill = await prisma.skill.update({
      where: { id },
      data: {
        name,
        category,
        level: level !== undefined ? parseInt(level, 10) : undefined,
        iconUrl,
        featured,
        order: order !== undefined ? parseInt(order, 10) : undefined,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Compétence mise à jour avec succès',
      data: updatedSkill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Supprimer une compétence
// @route DELETE /api/skills/:id
// @access Private (Admin)
export const deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingSkill = await prisma.skill.findUnique({ where: { id } });

    if (!existingSkill) {
      return res.status(404).json({
        success: false,
        message: 'Compétence non trouvée.',
      });
    }

    await prisma.skill.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: 'Compétence supprimée avec succès',
    });
  } catch (error) {
    next(error);
  }
};
