import Registration from '../models/registration.model.js';
import Event from '../models/event.model.js';
import User from '../models/user.model.js';
import sequelize from '../config/database.js';
import jwt from 'jsonwebtoken';

export class RegistrationService {
  static async createRegistration(data) {
    const event = await Event.findByPk(data.eventId);
    if (!event) {
      throw new Error('Target event does not exist.');
    }

    if (event.status !== 'PUBLISHED') {
      throw new Error('Cannot register for an event that is not published.');
    }

    // Verify seat availability
    if (event.availableSeats <= 0) {
      throw new Error('Sold out. No available seats remaining for this event.');
    }

    // Check for duplicate registration
    const existing = await Registration.findOne({
      where: { eventId: data.eventId, attendeeId: data.attendeeId }
    });
    if (existing) {
      throw new Error('You are already registered for this event.');
    }

    // Generate secure QR Code string
    const qrPayload = { eventId: data.eventId, attendeeId: data.attendeeId, timestamp: Date.now() };
    const qrCode = jwt.sign(qrPayload, process.env.JWT_SECRET || 'eventsphere_access_secret');
    
    // Create the registration (defaults to PENDING status)
    return await Registration.create({ ...data, qrCode });
  }

  static async getAllRegistrations(filters = {}) {
    const whereClause = {};
    if (filters.eventId) {
      whereClause.eventId = filters.eventId;
    }
    if (filters.attendeeId) {
      whereClause.attendeeId = filters.attendeeId;
    }
    if (filters.status) {
      whereClause.status = filters.status;
    }

    return await Registration.findAll({
      where: whereClause,
      include: [
        { model: Event, as: 'event', attributes: ['id', 'title', 'date', 'ticketPrice'] },
        { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
      ],
    });
  }

  static async getRegistrationById(id) {
    return await Registration.findByPk(id, {
      include: [
        { model: Event, as: 'event', attributes: ['id', 'title', 'date', 'ticketPrice'] },
        { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
      ],
    });
  }

  static async updateRegistrationStatus(id, status) {
    const registration = await Registration.findByPk(id);
    if (!registration) return null;

    const oldStatus = registration.status;

    if (status === 'CONFIRMED') {
      // Re-verify seat capacity before confirmation
      const event = await Event.findByPk(registration.eventId);
      if (event.availableSeats <= 0 && registration.status !== 'CONFIRMED') {
        throw new Error('Cannot confirm registration: event is fully booked.');
      }
    }

    const updated = await registration.update({ status });

    // SQLite triggers replication
    if (sequelize.options.dialect === 'sqlite') {
      // Switched to CONFIRMED: Decrement seats
      if (status === 'CONFIRMED' && oldStatus !== 'CONFIRMED') {
        const event = await Event.findByPk(registration.eventId);
        await event.update({
          availableSeats: Math.max(0, event.availableSeats - 1)
        });
      }
      // Switched from CONFIRMED: Increment seats
      else if (status !== 'CONFIRMED' && oldStatus === 'CONFIRMED') {
        const event = await Event.findByPk(registration.eventId);
        await event.update({
          availableSeats: Math.min(event.capacity, event.availableSeats + 1)
        });
      }
    }

    return updated;
  }

  static async deleteRegistration(id) {
    const registration = await Registration.findByPk(id);
    if (!registration) return false;
    await registration.destroy();
    return true;
  }
}

export default RegistrationService;
