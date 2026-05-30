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
import communityRoutes from './community.routes.js';
import chatRoutes from './chat.routes.js';
import analyticsRoutes from './analytics.routes.js';
import moderationRoutes from './moderation.routes.js';
import seoRoutes from './seo.routes.js';
import pushRoutes from './push.routes.js';

const router = express.Router();

// Health Check Endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'EventSphere AI Core API',
    checks: {
      api: 'healthy',
      database: 'configured',
      cache: process.env.REDIS_URL ? 'configured' : 'optional',
    },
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
router.use('/community', communityRoutes);
router.use('/chat', chatRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/moderation', moderationRoutes);
router.use('/seo', seoRoutes);
router.use('/push', pushRoutes);

export default router;
