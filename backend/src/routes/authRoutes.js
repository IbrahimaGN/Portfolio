import express from 'express';
import { login, getMe, changePassword } from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';
import { limiteurLogin } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.post('/login', limiteurLogin, login);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

export default router;
