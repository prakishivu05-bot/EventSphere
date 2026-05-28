import PaymentService from '../services/payment.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { registrationId, amount } = req.body;
  if (!registrationId || !amount) {
    return ApiResponse.error(res, 'Registration ID and Amount are required.', 400);
  }
  const orderDetails = await PaymentService.createRazorpayOrder(registrationId, amount);
  return ApiResponse.success(res, 'Razorpay order generated successfully.', orderDetails);
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const payment = await PaymentService.verifyRazorpayPayment(req.body);
  return ApiResponse.success(res, 'Payment verified and transaction logged successfully.', payment, 201);
});

export const processPayment = asyncHandler(async (req, res) => {
  const payment = await PaymentService.processPayment(req.body);
  return ApiResponse.success(res, 'Payment processed successfully.', payment, 201);
});

export const getAllPayments = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
  };
  const payments = await PaymentService.getAllPayments(filters);
  return ApiResponse.success(res, 'Payments retrieved successfully.', payments);
});

export const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await PaymentService.getPaymentById(req.params.id);
  
  if (!payment) {
    return ApiResponse.error(res, 'Payment record not found.', 404);
  }

  // Attendees can only view their own payments
  if (req.user.role === 'ATTENDEE' && payment.registration?.attendeeId !== req.user.id) {
    return ApiResponse.error(res, 'Unauthorized access to payment record.', 403);
  }

  return ApiResponse.success(res, 'Payment details retrieved successfully.', payment);
});

export const refundPayment = asyncHandler(async (req, res) => {
  const payment = await PaymentService.refundPayment(req.params.id);
  return ApiResponse.success(res, 'Payment refunded successfully.', payment);
});

export const exportCSV = asyncHandler(async (req, res) => {
  const csvContent = await PaymentService.exportPaymentsCSV();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=payment_ledger.csv');
  return res.status(200).send(csvContent);
});
