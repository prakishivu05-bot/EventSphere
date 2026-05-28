import CertificateService from '../services/certificate.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMyCertificates = asyncHandler(async (req, res) => {
  const certificates = await CertificateService.getAttendeeCertificates(req.user.id);
  return ApiResponse.success(res, 'My certificates retrieved successfully.', certificates);
});

export const getAttendeeCertificates = asyncHandler(async (req, res) => {
  const certificates = await CertificateService.getAttendeeCertificates(req.params.attendeeId);
  return ApiResponse.success(res, 'Attendee certificates retrieved successfully.', certificates);
});

export const getCertificateById = asyncHandler(async (req, res) => {
  const certificate = await CertificateService.getCertificateById(req.params.id);
  
  if (!certificate) {
    return ApiResponse.error(res, 'Certificate not found.', 404);
  }

  // Security check: attendees can only view their own certificates
  if (req.user.role === 'ATTENDEE' && certificate.registration.attendeeId !== req.user.id) {
    return ApiResponse.error(res, 'Unauthorized access to certificate.', 403);
  }

  return ApiResponse.success(res, 'Certificate retrieved successfully.', certificate);
});

export const createCertificate = asyncHandler(async (req, res) => {
  const { registrationId, certificateUrl } = req.body;
  const certificate = await CertificateService.createCertificate(registrationId, certificateUrl);
  return ApiResponse.success(res, 'Certificate generated successfully.', certificate, 201);
});
