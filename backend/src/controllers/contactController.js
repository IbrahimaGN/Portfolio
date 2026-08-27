import prisma from '../config/db.js';

// @desc Envoyer un message via le formulaire de contact
// @route POST /api/contact
// @access Public
export const sendMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Le nom, l’adresse e-mail et le message sont requis.',
      });
    }

    const contact = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject: subject || 'Nouveau message portfolio',
        message,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Votre message a été envoyé avec succès. Merci !',
      data: { id: contact.id, createdAt: contact.createdAt },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Obtenir tous les messages reçus
// @route GET /api/contact
// @access Private (Admin)
export const getMessages = async (req, res, next) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Marquer un message comme lu / non lu
// @route PATCH /api/contact/:id/read
// @access Private (Admin)
export const toggleReadMessage = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingMessage = await prisma.contactMessage.findUnique({ where: { id } });

    if (!existingMessage) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable.',
      });
    }

    const updatedMessage = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: !existingMessage.isRead },
    });

    return res.status(200).json({
      success: true,
      data: updatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Supprimer un message
// @route DELETE /api/contact/:id
// @access Private (Admin)
export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingMessage = await prisma.contactMessage.findUnique({ where: { id } });

    if (!existingMessage) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable.',
      });
    }

    await prisma.contactMessage.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: 'Message supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};
