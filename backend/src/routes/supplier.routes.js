import express from 'express';
import {
  createSupplier,
  getAllSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
  assignSupplierToEvent,
  removeSupplierFromEvent,
  getSuppliersForEvent,
} from '../controllers/supplier.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const supplierValidation = {
  body: {
    name: { required: true, min: 2, max: 255 },
    serviceType: { required: true, min: 3, max: 100 },
    email: { type: 'email' },
  },
};

const assignSupplierValidation = {
  body: {
    eventId: { required: true, type: 'uuid' },
    supplierId: { required: true, type: 'uuid' },
  },
};

const removeAssignmentValidation = {
  params: {
    eventId: { required: true, type: 'uuid' },
    supplierId: { required: true, type: 'uuid' },
  },
};

const eventSuppliersValidation = {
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
router.route('/')
  .get(protect, authorize('ADMIN', 'ORGANIZER'), getAllSuppliers)
  .post(protect, authorize('ADMIN', 'ORGANIZER'), validate(supplierValidation), createSupplier);

router.post('/assign', protect, authorize('ADMIN', 'ORGANIZER'), validate(assignSupplierValidation), assignSupplierToEvent);
router.delete('/assign/:eventId/:supplierId', protect, authorize('ADMIN', 'ORGANIZER'), validate(removeAssignmentValidation), removeSupplierFromEvent);
router.get('/event/:eventId', protect, authorize('ADMIN', 'ORGANIZER'), validate(eventSuppliersValidation), getSuppliersForEvent);

router.route('/:id')
  .get(protect, authorize('ADMIN', 'ORGANIZER'), validate(idValidation), getSupplierById)
  .put(protect, authorize('ADMIN', 'ORGANIZER'), validate({ ...idValidation, body: supplierValidation.body }), updateSupplier)
  .delete(protect, authorize('ADMIN'), validate(idValidation), deleteSupplier);

export default router;
