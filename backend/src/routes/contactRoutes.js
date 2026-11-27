import express from 'express';
import {
  sendMessage,
  getMessages,
  toggleReadMessage,
  deleteMessage,
} from '../controllers/contactController.js';
import { protect } from '../middlewares/auth.js';
import { limiteurContact } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.post('/', limiteurContact, sendMessage);
router.get('/', protect, getMessages);
router.patch('/:id/read', protect, toggleReadMessage);
router.delete('/:id', protect, deleteMessage);

export default router;
