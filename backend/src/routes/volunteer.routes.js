import express from 'express';
import {
  applyToVolunteer,
  updateVolunteerStatus,
  getVolunteersForEvent,
  getMyVolunteerAssignments,
} from '../controllers/volunteer.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const volunteerApplyValidation = {
  body: {
    eventId: { required: true, type: 'uuid' },
    roleAssigned: { required: true, min: 3 },
  },
};

const volunteerStatusValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
  body: {
    status: { required: true, type: 'enum', enum: ['APPLIED', 'APPROVED', 'REJECTED'] },
    roleAssigned: { type: 'string' },
  },
};

const getEventVolunteersValidation = {
  params: {
    eventId: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.post('/apply', protect, validate(volunteerApplyValidation), applyToVolunteer);
router.get('/my-assignments', protect, getMyVolunteerAssignments);
router.get('/event/:eventId', protect, authorize('ADMIN', 'ORGANIZER'), validate(getEventVolunteersValidation), getVolunteersForEvent);
router.put('/:id/status', protect, authorize('ADMIN', 'ORGANIZER'), validate(volunteerStatusValidation), updateVolunteerStatus);

export default router;
