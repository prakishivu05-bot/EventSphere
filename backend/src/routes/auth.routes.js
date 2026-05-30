import { Router } from 'express';
import { register, login, logout, refreshToken, verifyOtp, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { updateProfile } from '../controllers/community.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { body } from 'express-validator';
import { authLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

// Validation middleware can be added inline or extracted
const validateRegistration = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').notEmpty().withMessage('Name is required')
];

router.post('/register', validateRegistration, register);
router.post('/verify-otp', verifyOtp);
router.post('/login', authLimiter, login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/profile', protect, updateProfile);

export default router;
