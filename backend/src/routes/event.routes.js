import express from 'express';
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getParticipantCount,
  getRevenueSummary,
  getAttendanceAnalytics,
  getEventAttendees,
} from '../controllers/event.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { cacheMiddleware } from '../middlewares/cache.middleware.js';

const router = express.Router();

// Validation Rules
const eventValidation = {
  body: {
    title: { required: true, min: 3, max: 255 },
    date: { required: true, type: 'date' },
    venueId: { type: 'uuid' },
    capacity: { required: true, type: 'integer', min: 1 },
    ticketPrice: { type: 'number', min: 0.00 },
    status: { type: 'enum', enum: ['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'] },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.route('/')
  .get(cacheMiddleware(300), getAllEvents)
  .post(protect, authorize('ADMIN', 'ORGANIZER'), validate(eventValidation), createEvent);

router.route('/:id')
  .get(validate(idValidation), cacheMiddleware(300), getEventById)
  .put(protect, authorize('ADMIN', 'ORGANIZER'), validate({ ...idValidation, body: eventValidation.body }), updateEvent)
  .delete(protect, authorize('ADMIN', 'ORGANIZER'), validate(idValidation), deleteEvent);

// Stored Procedure Endpoints
router.get('/:id/participant-count', protect, validate(idValidation), getParticipantCount);
router.get('/:id/revenue-summary', protect, authorize('ADMIN', 'ORGANIZER'), validate(idValidation), getRevenueSummary);
router.get('/:id/attendance-analytics', protect, authorize('ADMIN', 'ORGANIZER'), validate(idValidation), getAttendanceAnalytics);
router.get('/:id/attendees', protect, validate(idValidation), getEventAttendees);

export default router;
