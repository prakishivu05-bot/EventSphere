import AttendanceService from '../services/attendance.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { Activity, Registration, User, Event } from '../models/index.js';

export const markAttendance = asyncHandler(async (req, res) => {
  const { registrationId, status, checkInTime } = req.body;
  const attendance = await AttendanceService.markAttendance(registrationId, status, checkInTime);

  if (status === 'PRESENT') {
    const registration = await Registration.findByPk(registrationId, {
      include: [
        { model: User, as: 'attendee', attributes: ['id', 'name'] },
        { model: Event, as: 'event', attributes: ['id', 'title'] }
      ]
    });

    if (registration?.attendee && registration?.event) {
      await Activity.create({
        userId: registration.attendee.id,
        type: 'ATTENDANCE',
        text: `${registration.attendee.name} attended ${registration.event.title}`,
        eventId: registration.event.id
      });
    }
  }

  return ApiResponse.success(res, 'Attendance logged successfully.', attendance);
});

export const getEventAttendance = asyncHandler(async (req, res) => {
  const attendance = await AttendanceService.getEventAttendance(req.params.eventId);
  return ApiResponse.success(res, 'Attendance logs retrieved successfully.', attendance);
});

export const getAttendanceById = asyncHandler(async (req, res) => {
  const attendance = await AttendanceService.getAttendanceById(req.params.id);
  if (!attendance) {
    return ApiResponse.error(res, 'Attendance log not found.', 404);
  }
  return ApiResponse.success(res, 'Attendance log retrieved successfully.', attendance);
});
