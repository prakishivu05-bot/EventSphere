import express from 'express';
import {
  markAttendance,
  getEventAttendance,
  getAttendanceById,
} from '../controllers/attendance.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const markAttendanceValidation = {
  body: {
    registrationId: { required: true, type: 'uuid' },
    status: { required: true, type: 'enum', enum: ['ABSENT', 'PRESENT'] },
  },
};

const getEventAttendanceValidation = {
  params: {
    eventId: { required: true, type: 'uuid' },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.post('/', protect, authorize('ADMIN', 'ORGANIZER'), validate(markAttendanceValidation), markAttendance);
router.get('/event/:eventId', protect, authorize('ADMIN', 'ORGANIZER'), validate(getEventAttendanceValidation), getEventAttendance);
router.get('/:id', protect, validate(idValidation), getAttendanceById);

export default router;
