import EventService from '../services/event.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createEvent = asyncHandler(async (req, res) => {
  // Attach current authenticated user as organizer
  const eventData = {
    ...req.body,
    organizerId: req.user.id,
  };
  const event = await EventService.createEvent(eventData);
  return ApiResponse.success(res, 'Event created successfully.', event, 201);
});

export const getAllEvents = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    organizerId: req.query.organizerId,
    venueId: req.query.venueId,
  };
  const events = await EventService.getAllEvents(filters);
  return ApiResponse.success(res, 'Events retrieved successfully.', events);
});

export const getEventById = asyncHandler(async (req, res) => {
  const event = await EventService.getEventById(req.params.id);
  if (!event) {
    return ApiResponse.error(res, 'Event not found.', 404);
  }
  return ApiResponse.success(res, 'Event retrieved successfully.', event);
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await EventService.updateEvent(req.params.id, req.body);
  if (!event) {
    return ApiResponse.error(res, 'Event not found or failed to update.', 404);
  }
  return ApiResponse.success(res, 'Event updated successfully.', event);
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const success = await EventService.deleteEvent(req.params.id);
  if (!success) {
    return ApiResponse.error(res, 'Event not found.', 404);
  }
  return ApiResponse.success(res, 'Event deleted successfully.');
});

// Stored Procedure 1: GetParticipantCount
export const getParticipantCount = asyncHandler(async (req, res) => {
  const count = await EventService.getParticipantCount(req.params.id);
  return ApiResponse.success(res, 'Participant count calculated successfully.', { count });
});

// Stored Procedure 2: GetRevenueSummary
export const getRevenueSummary = asyncHandler(async (req, res) => {
  const revenue = await EventService.getRevenueSummary(req.params.id);
  return ApiResponse.success(res, 'Revenue summary calculated successfully.', { totalRevenue: revenue });
});

// Stored Procedure 3: GetAttendanceAnalytics
export const getAttendanceAnalytics = asyncHandler(async (req, res) => {
  const analytics = await EventService.getAttendanceAnalytics(req.params.id);
  if (!analytics) {
    return ApiResponse.error(res, 'Analytics could not be calculated for this event.', 400);
  }
  return ApiResponse.success(res, 'Attendance analytics retrieved successfully.', analytics);
});

export const getEventAttendees = asyncHandler(async (req, res) => {
  const attendees = await EventService.getEventAttendees(req.params.id, req.user.id);
  return ApiResponse.success(res, 'Event attendees retrieved successfully.', attendees);
});
