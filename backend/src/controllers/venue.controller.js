import VenueService from '../services/venue.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createVenue = asyncHandler(async (req, res) => {
  const venue = await VenueService.createVenue(req.body);
  return ApiResponse.success(res, 'Venue created successfully.', venue, 201);
});

export const getAllVenues = asyncHandler(async (req, res) => {
  const venues = await VenueService.getAllVenues();
  return ApiResponse.success(res, 'Venues retrieved successfully.', venues);
});

export const getVenueById = asyncHandler(async (req, res) => {
  const venue = await VenueService.getVenueById(req.params.id);
  if (!venue) {
    return ApiResponse.error(res, 'Venue not found.', 404);
  }
  return ApiResponse.success(res, 'Venue retrieved successfully.', venue);
});

export const updateVenue = asyncHandler(async (req, res) => {
  const venue = await VenueService.updateVenue(req.params.id, req.body);
  if (!venue) {
    return ApiResponse.error(res, 'Venue not found.', 404);
  }
  return ApiResponse.success(res, 'Venue updated successfully.', venue);
});

export const deleteVenue = asyncHandler(async (req, res) => {
  const success = await VenueService.deleteVenue(req.params.id);
  if (!success) {
    return ApiResponse.error(res, 'Venue not found.', 404);
  }
  return ApiResponse.success(res, 'Venue deleted successfully.');
});
