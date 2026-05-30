import RegistrationService from '../services/registration.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { Activity, Event, User } from '../models/index.js';

export const createRegistration = asyncHandler(async (req, res) => {
  // If not admin, force attendeeId to be the current logged-in user
  const registrationData = {
    ...req.body,
    attendeeId: req.user.role === 'ADMIN' ? (req.body.attendeeId || req.user.id) : req.user.id,
  };

  const registration = await RegistrationService.createRegistration(registrationData);
  const [event, attendee] = await Promise.all([
    Event.findByPk(registration.eventId, { attributes: ['id', 'title'] }),
    User.findByPk(registration.attendeeId, { attributes: ['id', 'name'] })
  ]);

  if (event && attendee) {
    await Activity.create({
      userId: attendee.id,
      type: 'REGISTRATION',
      text: `${attendee.name} registered for ${event.title}`,
      eventId: event.id
    });
  }

  return ApiResponse.success(res, 'Registered for event successfully.', registration, 201);
});

export const getAllRegistrations = asyncHandler(async (req, res) => {
  const filters = {
    eventId: req.query.eventId,
    attendeeId: req.query.attendeeId,
    status: req.query.status,
  };

  // Regular attendees can only see their own registrations unless checking a specific event they organize (handled in guard middleware if needed, but basic filtering is fine)
  if (req.user.role === 'ATTENDEE') {
    filters.attendeeId = req.user.id;
  }

  const registrations = await RegistrationService.getAllRegistrations(filters);
  return ApiResponse.success(res, 'Registrations retrieved successfully.', registrations);
});

export const getRegistrationById = asyncHandler(async (req, res) => {
  const registration = await RegistrationService.getRegistrationById(req.params.id);
  
  if (!registration) {
    return ApiResponse.error(res, 'Registration not found.', 404);
  }

  // Attendance authorization check
  if (req.user.role === 'ATTENDEE' && registration.attendeeId !== req.user.id) {
    return ApiResponse.error(res, 'Unauthorized access to registration details.', 403);
  }

  return ApiResponse.success(res, 'Registration retrieved successfully.', registration);
});

export const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const registration = await RegistrationService.updateRegistrationStatus(req.params.id, status);
  
  if (!registration) {
    return ApiResponse.error(res, 'Registration not found.', 404);
  }

  return ApiResponse.success(res, `Registration status updated to ${status} successfully.`, registration);
});

export const deleteRegistration = asyncHandler(async (req, res) => {
  const success = await RegistrationService.deleteRegistration(req.params.id);
  if (!success) {
    return ApiResponse.error(res, 'Registration not found.', 404);
  }
  return ApiResponse.success(res, 'Registration deleted successfully.');
});
