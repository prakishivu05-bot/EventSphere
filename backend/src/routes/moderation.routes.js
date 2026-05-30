import express from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { generateModerationReport, getModerationDashboard, manageUser, moderateFlaggedContent } from '../controllers/moderation.controller.js';

const router = express.Router();

router.use(authenticate, authorize(['ADMIN']));
router.get('/dashboard', getModerationDashboard);
router.post('/flagged/:id/actions', moderateFlaggedContent);
router.post('/users/:id/actions', manageUser);
router.get('/reports', generateModerationReport);

export default router;
