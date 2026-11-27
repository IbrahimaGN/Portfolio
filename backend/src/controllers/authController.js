import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { signerJeton } from '../config/jwt.js';

// Coût bcrypt utilisé pour le hachage des mots de passe
const COUT_BCRYPT = 12;
// Hash factice constant (coût 12, mot de passe aléatoire inconnu) : comparé lorsque l'e-mail est inconnu
// pour que le temps de réponse ne révèle pas l'existence d'un compte
const HASH_FACTICE = '$2a$12$npJnX1Ou6dgPpaQ2pnW3M.u1Rw4EkWKgC6gDuAYP8Ud8iCc0aViv6';

const generateToken = (id) => {
  return signerJeton({ id });
};

// @desc Login Admin
// @route POST /api/auth/login
// @access Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un e-mail et un mot de passe.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Comparaison factice pour un temps de réponse équivalent à celui d'un compte existant
      await bcrypt.compare(password, HASH_FACTICE);
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides.',
      });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Obtenir les infos du profil connecté
// @route GET /api/auth/me
// @access Private (Admin)
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

// @desc Changer le mot de passe Admin
// @route PUT /api/auth/change-password
// @access Private (Admin)
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez renseigner le mot de passe actuel et le nouveau mot de passe.',
      });
    }

    // bcrypt tronque au-delà de 72 octets (et non 72 caractères : accents et emojis comptent plusieurs octets)
    if (newPassword.length < 12 || Buffer.byteLength(newPassword, 'utf8') > 72) {
      return res.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit contenir entre 12 et 72 caractères.',
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit être différent du mot de passe actuel.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel incorrect.',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, COUT_BCRYPT);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword },
    });

    return res.status(200).json({
      success: true,
      message: 'Mot de passe mis à jour avec succès.',
    });
  } catch (error) {
    next(error);
  }
};
