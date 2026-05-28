import NotificationService from '../services/notification.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getUserNotifications = asyncHandler(async (req, res) => {
  const notifications = await NotificationService.getUserNotifications(req.user.id);
  return ApiResponse.success(res, 'Notifications retrieved successfully.', notifications);
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await NotificationService.markAsRead(req.params.id);
  
  if (!notification) {
    return ApiResponse.error(res, 'Notification not found.', 404);
  }

  if (notification.userId !== req.user.id) {
    return ApiResponse.error(res, 'Unauthorized access to notification.', 403);
  }

  return ApiResponse.success(res, 'Notification marked as read successfully.', notification);
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await NotificationService.markAllAsRead(req.user.id);
  return ApiResponse.success(res, 'All notifications marked as read.');
});
