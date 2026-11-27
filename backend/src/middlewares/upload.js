import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// Configuration du stockage Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'portfolio_assets',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf'],
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  },
});

// Filtre des types de fichiers acceptés
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'application/pdf',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const erreurFormat = new Error('Format de fichier non pris en charge (images ou PDF uniquement).');
    erreurFormat.status = 400;
    cb(erreurFormat, false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // Limite de 10 MB par fichier
  },
});
