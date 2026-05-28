import FeedbackService from '../services/feedback.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createFeedback = asyncHandler(async (req, res) => {
  const feedbackData = {
    ...req.body,
    attendeeId: req.user.id, // Authenticated attendee
  };
  const feedback = await FeedbackService.createFeedback(feedbackData);
  return ApiResponse.success(res, 'Feedback submitted successfully.', feedback, 201);
});

export const getFeedbackForEvent = asyncHandler(async (req, res) => {
  const feedback = await FeedbackService.getFeedbackForEvent(req.params.eventId);
  return ApiResponse.success(res, 'Event feedback retrieved successfully.', feedback);
});

export const getAverageRating = asyncHandler(async (req, res) => {
  const average = await FeedbackService.getAverageRatingForEvent(req.params.eventId);
  return ApiResponse.success(res, 'Event average rating retrieved successfully.', average);
});
