import express from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', getProfile);
router.put('/', protect, updateProfile);

export default router;
