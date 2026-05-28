import Event from '../models/event.model.js';
import Venue from '../models/venue.model.js';
import User from '../models/user.model.js';
import Registration from '../models/registration.model.js';
import Payment from '../models/payment.model.js';
import Attendance from '../models/attendance.model.js';
import sequelize from '../config/database.js';

export class EventService {
  static async createEvent(data) {
    // Set available seats equal to capacity on creation
    const eventData = {
      ...data,
      availableSeats: data.capacity,
    };
    return await Event.create(eventData);
  }

  static async getAllEvents(filters = {}) {
    const whereClause = {};
    if (filters.status) {
      whereClause.status = filters.status;
    }
    if (filters.organizerId) {
      whereClause.organizerId = filters.organizerId;
    }
    if (filters.venueId) {
      whereClause.venueId = filters.venueId;
    }

    return await Event.findAll({
      where: whereClause,
      include: [
        { model: Venue, as: 'venue', attributes: ['name', 'address', 'capacity'] },
        { model: User, as: 'organizer', attributes: ['id', 'name', 'email'] },
      ],
    });
  }

  static async getEventById(id) {
    return await Event.findByPk(id, {
      include: [
        { model: Venue, as: 'venue', attributes: ['name', 'address', 'capacity'] },
        { model: User, as: 'organizer', attributes: ['id', 'name', 'email'] },
      ],
    });
  }

  static async updateEvent(id, data) {
    const event = await Event.findByPk(id);
    if (!event) return null;
    
    // If capacity changes, adjust available seats accordingly
    if (data.capacity !== undefined && data.capacity !== event.capacity) {
      const difference = data.capacity - event.capacity;
      data.availableSeats = Math.max(0, event.availableSeats + difference);
    }
    
    return await event.update(data);
  }

  static async deleteEvent(id) {
    const event = await Event.findByPk(id);
    if (!event) return false;
    await event.destroy();
    return true;
  }

  // Stored Procedure 1: GetParticipantCount
  static async getParticipantCount(eventId) {
    if (sequelize.options.dialect === 'sqlite') {
      const count = await Registration.count({
        where: { eventId, status: 'CONFIRMED' }
      });
      return count;
    }

    const result = await sequelize.query(
      'CALL GetParticipantCount(:eventId, @total)',
      {
        replacements: { eventId },
        type: sequelize.QueryTypes.RAW,
      }
    );
    // Return the result set returned by procedure select fallback
    return result[0] ? result[0].total_participants : 0;
  }

  // Stored Procedure 2: GetRevenueSummary
  static async getRevenueSummary(eventId) {
    if (sequelize.options.dialect === 'sqlite') {
      const registrations = await Registration.findAll({
        where: { eventId, status: 'CONFIRMED' },
        include: [{
          model: Payment,
          as: 'payment',
          where: { status: 'COMPLETED' }
        }]
      });
      return registrations.reduce((sum, r) => sum + parseFloat(r.payment.amount || 0), 0.00);
    }

    const result = await sequelize.query(
      'CALL GetRevenueSummary(:eventId, @total_revenue)',
      {
        replacements: { eventId },
        type: sequelize.QueryTypes.RAW,
      }
    );
    return result[0] ? parseFloat(result[0].total_revenue || 0) : 0.00;
  }

  // Stored Procedure 3: GetAttendanceAnalytics
  static async getAttendanceAnalytics(eventId) {
    if (sequelize.options.dialect === 'sqlite') {
      const totalConfirmed = await Registration.count({
        where: { eventId, status: 'CONFIRMED' }
      });

      const registrations = await Registration.findAll({
        where: { eventId, status: 'CONFIRMED' },
        include: [{
          model: Attendance,
          as: 'attendance'
        }]
      });

      let presentCount = 0;
      let absentCount = 0;

      for (const reg of registrations) {
        if (reg.attendance && reg.attendance.status === 'PRESENT') {
          presentCount++;
        } else {
          absentCount++;
        }
      }

      const percentage = totalConfirmed > 0 ? parseFloat(((presentCount / totalConfirmed) * 100).toFixed(2)) : 0.00;

      return {
        total_confirmed_registrations: totalConfirmed,
        total_present: presentCount,
        total_absent: absentCount,
        attendance_percentage: percentage
      };
    }

    const result = await sequelize.query(
      'CALL GetAttendanceAnalytics(:eventId)',
      {
        replacements: { eventId },
        type: sequelize.QueryTypes.RAW,
      }
    );
    return result && result.length > 0 ? result[0] : null;
  }
}

export default EventService;
