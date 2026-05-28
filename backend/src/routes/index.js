import express from 'express';
import authRoutes from './auth.routes.js';
import venueRoutes from './venue.routes.js';
import eventRoutes from './event.routes.js';
import registrationRoutes from './registration.routes.js';
import attendanceRoutes from './attendance.routes.js';
import certificateRoutes from './certificate.routes.js';
import paymentRoutes from './payment.routes.js';
import volunteerRoutes from './volunteer.routes.js';
import supplierRoutes from './supplier.routes.js';
import notificationRoutes from './notification.routes.js';
import feedbackRoutes from './feedback.routes.js';
import aiRoutes from './ai.routes.js';

const router = express.Router();

// Health Check Endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    service: 'EventSphere AI Core API',
  });
});

// Mount Routes Namespaces
router.use('/auth', authRoutes);
router.use('/venues', venueRoutes);
router.use('/events', eventRoutes);
router.use('/registrations', registrationRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/certificates', certificateRoutes);
router.use('/payments', paymentRoutes);
router.use('/volunteers', volunteerRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/notifications', notificationRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/ai', aiRoutes);

export default router;

