import express from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { getPushArchitecture, savePushSubscription } from '../controllers/push.controller.js';

const router = express.Router();

router.get('/architecture', getPushArchitecture);
router.post('/subscribe', authenticate, savePushSubscription);

export default router;
