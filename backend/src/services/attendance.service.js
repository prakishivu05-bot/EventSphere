import Attendance from '../models/attendance.model.js';
import Registration from '../models/registration.model.js';
import User from '../models/user.model.js';
import Event from '../models/event.model.js';

export class AttendanceService {
  static async markAttendance(registrationId, status, checkInTime = null) {
    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      throw new Error('Registration record not found.');
    }

    if (registration.status !== 'CONFIRMED') {
      throw new Error('Cannot log attendance for an unconfirmed registration.');
    }

    let attendance = await Attendance.findOne({ where: { registrationId } });

    const fields = {
      status,
      checkInTime: status === 'PRESENT' ? (checkInTime || new Date()) : null,
    };

    if (attendance) {
      return await attendance.update(fields);
    } else {
      return await Attendance.create({
        registrationId,
        ...fields,
      });
    }
  }

  static async getEventAttendance(eventId) {
    return await Attendance.findAll({
      include: [
        {
          model: Registration,
          as: 'registration',
          where: { eventId },
          include: [
            { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
          ],
        },
      ],
    });
  }

  static async getAttendanceById(id) {
    return await Attendance.findByPk(id, {
      include: [
        {
          model: Registration,
          as: 'registration',
          include: [
            { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
            { model: Event, as: 'event', attributes: ['id', 'title'] },
          ],
        },
      ],
    });
  }
}

export default AttendanceService;
