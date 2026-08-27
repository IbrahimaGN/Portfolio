import express from 'express';
import { uploadFile, uploadMultipleFiles } from '../controllers/uploadController.js';
import { protect } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();

router.post('/', protect, upload.single('file'), uploadFile);
router.post('/multiple', protect, upload.array('files', 10), uploadMultipleFiles);

export default router;
