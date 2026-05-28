import express from 'express';
import {
  processPayment,
  getAllPayments,
  getPaymentById,
  refundPayment,
  createOrder,
  verifyPayment,
  exportCSV,
} from '../controllers/payment.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Validation Rules
const paymentProcessValidation = {
  body: {
    registrationId: { required: true, type: 'uuid' },
    amount: { required: true, type: 'number', min: 0.01 },
    paymentMethod: { required: true, min: 2 },
  },
};

const createOrderValidation = {
  body: {
    registrationId: { required: true, type: 'uuid' },
    amount: { required: true, type: 'number', min: 0.01 },
  },
};

const verifyPaymentValidation = {
  body: {
    registrationId: { required: true, type: 'uuid' },
    razorpayOrderId: { required: true },
    razorpayPaymentId: { required: true },
    razorpaySignature: { required: true },
  },
};

const idValidation = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// Export endpoint (must be BEFORE ID-based parameter routes to prevent capture)
router.get('/export', protect, authorize('ADMIN', 'ORGANIZER'), exportCSV);

// Base Routes Definitions
router.route('/')
  .get(protect, authorize('ADMIN', 'ORGANIZER'), getAllPayments)
  .post(protect, validate(paymentProcessValidation), processPayment);

// Razorpay / Demo Core Routes
router.post('/orders', protect, validate(createOrderValidation), createOrder);
router.post('/verify', protect, validate(verifyPaymentValidation), verifyPayment);

// ID-based routes
router.route('/:id')
  .get(protect, validate(idValidation), getPaymentById);

router.post('/:id/refund', protect, authorize('ADMIN'), validate(idValidation), refundPayment);

export default router;
