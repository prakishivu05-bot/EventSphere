import express from 'express';
import {
  createRegistration,
  getAllRegistrations,
  getRegistrationById,
  updateRegistrationStatus,
  deleteRegistration,
} from '../controllers/registration.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const registrationCreateValidation = {
  body: {
    eventId: { required: true, type: 'uuid' },
  },
};

const registrationStatusValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
  body: {
    status: { required: true, type: 'enum', enum: ['PENDING', 'CONFIRMED', 'CANCELLED'] },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.route('/')
  .get(protect, getAllRegistrations)
  .post(protect, validate(registrationCreateValidation), createRegistration);

router.route('/:id')
  .get(protect, validate(idValidation), getRegistrationById)
  .delete(protect, authorize('ADMIN'), validate(idValidation), deleteRegistration);

router.put('/:id/status', protect, authorize('ADMIN', 'ORGANIZER'), validate(registrationStatusValidation), updateRegistrationStatus);

export default router;
