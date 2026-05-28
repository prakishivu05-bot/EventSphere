import express from 'express';
import {
  createFeedback,
  getFeedbackForEvent,
  getAverageRating,
} from '../controllers/feedback.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const feedbackSubmitValidation = {
  body: {
    eventId: { required: true, type: 'uuid' },
    rating: { required: true, type: 'integer', min: 1, max: 5 },
    comments: { type: 'string' },
  },
};

const eventFeedbackValidation = {
  params: {
    eventId: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.post('/', protect, validate(feedbackSubmitValidation), createFeedback);
router.get('/event/:eventId', validate(eventFeedbackValidation), getFeedbackForEvent);
router.get('/event/:eventId/average', validate(eventFeedbackValidation), getAverageRating);

export default router;
