import express from 'express';
import {
  getMyCertificates,
  getAttendeeCertificates,
  getCertificateById,
  createCertificate,
} from '../controllers/certificate.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const attendeeCertificatesValidation = {
  params: {
    attendeeId: { required: true, type: 'uuid' },
  },
};

const createCertificateValidation = {
  body: {
    registrationId: { required: true, type: 'uuid' },
    certificateUrl: { required: true, min: 10 },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.get('/me', protect, getMyCertificates);
router.get('/attendee/:attendeeId', protect, authorize('ADMIN', 'ORGANIZER'), validate(attendeeCertificatesValidation), getAttendeeCertificates);
router.get('/:id', protect, validate(idValidation), getCertificateById);
router.post('/', protect, authorize('ADMIN'), validate(createCertificateValidation), createCertificate);

export default router;
