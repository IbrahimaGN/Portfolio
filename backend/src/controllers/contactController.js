import { randomUUID } from 'node:crypto';
import prisma from '../config/db.js';

const MESSAGE_SUCCES = 'Votre message a été envoyé avec succès. Merci !';
const SUJET_PAR_DEFAUT = 'Nouveau message portfolio';
// Regex volontairement simple : texte@texte.extension (la longueur est bornée avant le test)
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Vérifie qu'une valeur est un texte dont la longueur (après trim) est comprise entre min et max
const estTexteValide = (valeur, min, max) =>
  typeof valeur === 'string' && valeur.trim().length >= min && valeur.trim().length <= max;

// Valide le corps du formulaire de contact. Renvoie { erreur } ou { donnees } (champs attendus, trimés).
const validerMessageContact = ({ name, email, subject, message }) => {
  if (!estTexteValide(name, 2, 100)) {
    return { erreur: 'Le nom est requis et doit contenir entre 2 et 100 caractères.' };
  }
  if (!estTexteValide(email, 3, 254) || !REGEX_EMAIL.test(email.trim())) {
    return { erreur: 'Veuillez fournir une adresse e-mail valide (254 caractères maximum).' };
  }
  if (subject !== undefined && subject !== null && !estTexteValide(subject, 0, 200)) {
    return { erreur: 'L’objet doit être un texte de 200 caractères maximum.' };
  }
  if (!estTexteValide(message, 10, 5000)) {
    return { erreur: 'Le message est requis et doit contenir entre 10 et 5000 caractères.' };
  }

  return {
    donnees: {
      name: name.trim(),
      email: email.trim(),
      subject: (typeof subject === 'string' && subject.trim()) || SUJET_PAR_DEFAUT,
      message: message.trim(),
    },
  };
};

// @desc Envoyer un message via le formulaire de contact
// @route POST /api/contact
// @access Public
export const sendMessage = async (req, res, next) => {
  try {
    const corps = req.body || {};

    const { erreur, donnees } = validerMessageContact(corps);

    if (erreur) {
      return res.status(400).json({
        success: false,
        message: erreur,
      });
    }

    // Honeypot anti-bot (testé après la validation pour que la réponse soit indiscernable) :
    // champ caché "website" rempli => faux succès silencieux, rien n'est enregistré
    if (typeof corps.website === 'string' && corps.website.trim() !== '') {
      return res.status(201).json({
        success: true,
        message: MESSAGE_SUCCES,
        data: { id: randomUUID(), createdAt: new Date() },
      });
    }

    const contact = await prisma.contactMessage.create({
      data: donnees,
    });

    return res.status(201).json({
      success: true,
      message: MESSAGE_SUCCES,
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
