import { Router } from 'express';
import {
  getChatHistory,
  sendChatMessage,
  sendTypingStatus,
  toggleMessagePin
} from '../controllers/chat.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = Router();

// Message log retrieval & Send message
router.route('/:eventId')
  .get(protect, getChatHistory)
  .post(protect, sendChatMessage);

// Typing status heartbeat update
router.post('/:eventId/typing', protect, sendTypingStatus);

// Toggle pin message route
router.put('/:eventId/pin/:messageId', protect, toggleMessagePin);

export default router;
