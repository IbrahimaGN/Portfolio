import prisma from '../config/db.js';

// @desc Obtenir les informations du profil public
// @route GET /api/profile
// @access Public
export const getProfile = async (req, res, next) => {
  try {
    const profile = await prisma.profile.findFirst();

    if (!profile) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'Aucun profil configuré pour le moment.',
      });
    }

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Créer ou mettre à jour le profil
// @route PUT /api/profile
// @access Private (Admin)
export const updateProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      title,
      bio,
      avatarUrl,
      cvUrl,
      email,
      phone,
      location,
      githubUrl,
      linkedinUrl,
      twitterUrl,
      status,
    } = req.body;

    const existingProfile = await prisma.profile.findFirst();

    let profile;

    if (existingProfile) {
      profile = await prisma.profile.update({
        where: { id: existingProfile.id },
        data: {
          fullName,
          title,
          bio,
          avatarUrl,
          cvUrl,
          email,
          phone,
          location,
          githubUrl,
          linkedinUrl,
          twitterUrl,
          status,
        },
      });
    } else {
      profile = await prisma.profile.create({
        data: {
          fullName: fullName || 'Mon Nom',
          title: title || 'Développeur Full Stack',
          bio: bio || 'Bienvenue sur mon portfolio.',
          avatarUrl,
          cvUrl,
          email: email || 'contact@example.com',
          phone,
          location,
          githubUrl,
          linkedinUrl,
          twitterUrl,
          status,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};
