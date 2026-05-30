import express from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { exportAnalytics, getOrganizerAnalytics } from '../controllers/analytics.controller.js';

const router = express.Router();

router.get('/organizer', authenticate, authorize(['ADMIN', 'ORGANIZER']), getOrganizerAnalytics);
router.get('/export/:type', authenticate, authorize(['ADMIN', 'ORGANIZER']), exportAnalytics);

export default router;
