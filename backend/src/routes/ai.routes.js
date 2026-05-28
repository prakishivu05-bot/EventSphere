import express from 'express';
import {
  generateDescription,
  recommendEvents,
  chatAssistant,
  getParticipationInsights,
} from '../controllers/ai.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const generateDescriptionValidation = {
  body: {
    title: { required: true, min: 3 },
    category: { required: true },
  },
};

const chatAssistantValidation = {
  body: {
    messages: { required: true },
  },
};

// Route Definitions
router.post('/generate-description', protect, authorize('ADMIN', 'ORGANIZER'), validate(generateDescriptionValidation), generateDescription);
router.post('/recommendations', protect, recommendEvents);
router.post('/assistant', protect, validate(chatAssistantValidation), chatAssistant);
router.post('/participation-insights', protect, getParticipationInsights);

export default router;
