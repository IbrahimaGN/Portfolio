import multer from 'multer';
import cloudinary from '../config/cloudinary.js';

// Paramètres d'envoi vers Cloudinary (identiques à l'ancienne configuration multer-storage-cloudinary).
// Recréés à chaque envoi car le SDK Cloudinary retire certaines clés des options qu'il reçoit.
const creerParametresCloudinary = () => ({
  folder: 'portfolio_assets',
  allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf'],
  transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  // Type « image » comme avant : Cloudinary range aussi les PDF et SVG dans ce type,
  // et refuse d'office un fichier qui n'est pas une image (le type MIME est déclaré par le client)
  resource_type: 'image',
  // Délai d'inactivité de la connexion vers Cloudinary (60 s par défaut) : libère plus vite
  // la connexion d'un envoi abandonné (fichier trop volumineux, erreur côté Cloudinary)
  timeout: 20000,
});

// Erreur renvoyée au client quand Cloudinary échoue : jamais le statut ni le message bruts du SDK
// (un 401 Cloudinary déconnecterait l'admin côté frontend, et le message contient des détails techniques)
const erreurStockage = (err) => {
  console.error('Échec Cloudinary:', { http_code: err?.http_code, message: err?.message });
  const refus = err?.http_code === 400; // fichier invalide ou format refusé par Cloudinary
  const erreur = new Error(
    refus ? 'Fichier refusé par le service de stockage.' : 'Service de stockage indisponible, réessayez plus tard.'
  );
  erreur.status = refus ? 400 : 502;
  erreur.expose = true; // message rédigé pour le client, affiché même en production
  return erreur;
};

// Moteur de stockage Multer maison : envoie le flux du fichier directement à Cloudinary
// (remplace multer-storage-cloudinary, abandonné et limité à cloudinary 1.x)
const stockageCloudinary = {
  _handleFile(req, file, cb) {
    let termine = false;
    let fluxCloudinary;

    // Garantit un seul appel du callback, quelle que soit l'erreur ou la réponse arrivée en premier
    const terminer = (err, info) => {
      if (termine) return;
      termine = true;
      cb(err, info);
    };

    // Débranche le fichier de Cloudinary ; le reste du fichier est lu et ignoré pour ne pas bloquer la requête
    const detacherFlux = () => {
      if (fluxCloudinary) file.stream.unpipe(fluxCloudinary);
      file.stream.resume();
    };

    // Interrompt l'envoi sans terminer la requête Cloudinary : un fichier tronqué n'est jamais enregistré
    // (destroy() sans argument : aucun événement « error » n'est émis)
    const abandonnerEnvoi = (err) => {
      detacherFlux();
      if (fluxCloudinary) fluxCloudinary.destroy();
      terminer(err);
    };

    // Erreur du flux d'entrée (requête interrompue, flux détruit…)
    file.stream.on('error', abandonnerEnvoi);

    // Fichier trop volumineux : Multer renvoie déjà LIMIT_FILE_SIZE (413), inutile de poursuivre l'envoi
    file.stream.on('limit', () => {
      abandonnerEnvoi(new Error('Envoi vers Cloudinary interrompu : fichier trop volumineux.'));
    });

    try {
      fluxCloudinary = cloudinary.uploader.upload_stream(creerParametresCloudinary(), (err, result) => {
        if (err) {
          // Cloudinary a déjà répondu : on arrête seulement d'envoyer la suite du fichier
          detacherFlux();
          return terminer(erreurStockage(err));
        }

        terminer(null, {
          path: result.secure_url,
          filename: result.public_id,
          size: result.bytes,
          // Conservé pour supprimer le fichier avec le bon type si la requête échoue ensuite
          // (interne : le contrôleur choisit les champs renvoyés, ne jamais renvoyer req.file en entier)
          resource_type: result.resource_type,
        });
      });
      // Par sécurité : une erreur du flux d'envoi ne doit jamais faire tomber le serveur
      fluxCloudinary.on('error', (err) => abandonnerEnvoi(erreurStockage(err)));
    } catch (err) {
      // Exception synchrone du SDK (ex. configuration Cloudinary absente)
      return abandonnerEnvoi(erreurStockage(err));
    }

    file.stream.pipe(fluxCloudinary);
  },

  // Appelé par Multer pour supprimer un fichier déjà envoyé quand la requête échoue (ex. un fichier refusé parmi plusieurs)
  _removeFile(req, file, cb) {
    if (!file.filename) return cb(null);

    const options = { resource_type: file.resource_type || 'image', invalidate: true };

    // Un échec de suppression ne doit pas masquer l'erreur d'origine : il est journalisé puis ignoré
    const ignorerErreur = (err) => {
      if (err) {
        console.warn('Suppression Cloudinary impossible:', { filename: file.filename, message: err.message });
      }
      cb(null);
    };

    try {
      cloudinary.uploader.destroy(file.filename, options, ignorerErreur);
    } catch (err) {
      ignorerErreur(err);
    }
  },
};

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
  storage: stockageCloudinary,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // Limite de 10 MB par fichier
  },
});
