import VolunteerService from '../services/volunteer.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const applyToVolunteer = asyncHandler(async (req, res) => {
  const volunteerData = {
    ...req.body,
    userId: req.user.id, // Authenticated attendee
  };
  const volunteer = await VolunteerService.applyToVolunteer(volunteerData);
  return ApiResponse.success(res, 'Volunteer application submitted.', volunteer, 201);
});

export const updateVolunteerStatus = asyncHandler(async (req, res) => {
  const { status, roleAssigned } = req.body;
  const volunteer = await VolunteerService.updateVolunteerStatus(req.params.id, status, roleAssigned);
  
  if (!volunteer) {
    return ApiResponse.error(res, 'Volunteer application not found.', 404);
  }

  return ApiResponse.success(res, `Volunteer application status updated to ${status}.`, volunteer);
});

export const getVolunteersForEvent = asyncHandler(async (req, res) => {
  const volunteers = await VolunteerService.getVolunteersForEvent(req.params.eventId);
  return ApiResponse.success(res, 'Volunteers retrieved successfully.', volunteers);
});

export const getMyVolunteerAssignments = asyncHandler(async (req, res) => {
  const assignments = await VolunteerService.getVolunteerAssignmentsForUser(req.user.id);
  return ApiResponse.success(res, 'My volunteer assignments retrieved successfully.', assignments);
});
