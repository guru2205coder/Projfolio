import express from 'express';
import { protect } from '../middleware/auth.js';
import { sendMessage, getMessages, getUsersForSidebar, markMessagesAsRead } from '../controllers/messageController.js';

const router = express.Router();

router.get('/users', protect, getUsersForSidebar);
router.get('/:id', protect, getMessages);
router.post('/send', protect, sendMessage);
router.post('/read/:id', protect, markMessagesAsRead);

export default router;
