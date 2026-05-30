import { Router } from 'express';
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getUserProfile,
  getActivityFeed,
  updateProfile
} from '../controllers/community.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = Router();

// Feed & Settings Routes
router.get('/feed', protect, getActivityFeed);
router.put('/profile', protect, updateProfile);

// Profile and lists routes
router.get('/profile/:id', protect, getUserProfile);
router.get('/followers/:id', protect, getFollowers);
router.get('/following/:id', protect, getFollowing);

// Follow/Unfollow routes
router.post('/follow/:id', protect, followUser);
router.delete('/follow/:id', protect, unfollowUser);

export default router;
