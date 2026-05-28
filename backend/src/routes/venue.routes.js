import express from 'express';
import {
  createVenue,
  getAllVenues,
  getVenueById,
  updateVenue,
  deleteVenue,
} from '../controllers/venue.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const venueValidation = {
  body: {
    name: { required: true, min: 2, max: 255 },
    address: { required: true, min: 5, max: 255 },
    capacity: { required: true, type: 'integer', min: 1 },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Routes Definitions
router.route('/')
  .get(protect, getAllVenues)
  .post(protect, authorize('ADMIN', 'ORGANIZER'), validate(venueValidation), createVenue);

router.route('/:id')
  .get(protect, validate(idValidation), getVenueById)
  .put(protect, authorize('ADMIN', 'ORGANIZER'), validate({ ...idValidation, body: venueValidation.body }), updateVenue)
  .delete(protect, authorize('ADMIN'), validate(idValidation), deleteVenue);

export default router;
