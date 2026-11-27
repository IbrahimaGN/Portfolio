import prisma from '../config/db.js';
import { verifierJeton } from '../config/jwt.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    // Format exigé : "Bearer <jeton>" (avec l'espace)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.slice('Bearer '.length).trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Accès non autorisé. Veuillez vous connecter.',
      });
    }

    const decoded = verifierJeton(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur introuvable ou jeton invalide.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    // Le détail de l'erreur n'est pas transmis au client
    return res.status(401).json({
      success: false,
      message: 'Jeton expiré ou non valide.',
    });
  }
};
