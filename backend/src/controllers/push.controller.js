import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

const subscriptions = new Map();

export const savePushSubscription = asyncHandler(async (req, res) => {
  const key = req.user?.id || req.body.endpoint;
  subscriptions.set(key, {
    userId: req.user?.id,
    subscription: req.body,
    createdAt: new Date().toISOString(),
  });
  return ApiResponse.success(res, 'Push subscription saved.', { key });
});

export const getPushArchitecture = asyncHandler(async (req, res) => {
  return ApiResponse.success(res, 'Push architecture ready.', {
    provider: 'web-push-compatible',
    endpoint: '/api/push/subscribe',
    subscriptions: subscriptions.size,
    notificationTypes: ['ticket', 'reminder', 'check-in', 'moderation'],
  });
});
