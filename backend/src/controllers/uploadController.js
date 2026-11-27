// @desc Upload d'un fichier image ou document vers Cloudinary via Multer
// @route POST /api/upload
// @access Private (Admin)
export const uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier n’a été téléversé.',
    });
  }

  // Le moteur de stockage de middlewares/upload.js place l'URL sécurisée Cloudinary dans req.file.path
  return res.status(200).json({
    success: true,
    message: 'Fichier téléversé avec succès sur Cloudinary',
    url: req.file.path,
    filename: req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
};

// @desc Upload de plusieurs fichiers
// @route POST /api/upload/multiple
// @access Private (Admin)
export const uploadMultipleFiles = (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier n’a été téléversé.',
    });
  }

  const fileUrls = req.files.map((file) => file.path);

  return res.status(200).json({
    success: true,
    message: `${req.files.length} fichiers téléversés avec succès`,
    urls: fileUrls,
    files: req.files.map((f) => ({
      url: f.path,
      filename: f.filename,
      mimetype: f.mimetype,
    })),
  });
};
