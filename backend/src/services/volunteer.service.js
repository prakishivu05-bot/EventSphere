import Volunteer from '../models/volunteer.model.js';
import Event from '../models/event.model.js';
import User from '../models/user.model.js';

export class VolunteerService {
  static async applyToVolunteer(data) {
    const event = await Event.findByPk(data.eventId);
    if (!event) {
      throw new Error('Target event does not exist.');
    }

    // Verify user exists
    const user = await User.findByPk(data.userId);
    if (!user) {
      throw new Error('User not found.');
    }

    return await Volunteer.create({
      ...data,
      status: 'APPLIED',
    });
  }

  static async updateVolunteerStatus(id, status, roleAssigned = null) {
    const volunteer = await Volunteer.findByPk(id);
    if (!volunteer) return null;

    const updates = { status };
    if (roleAssigned) {
      updates.roleAssigned = roleAssigned;
    }

    return await volunteer.update(updates);
  }

  static async getVolunteersForEvent(eventId) {
    return await Volunteer.findAll({
      where: { eventId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      ],
    });
  }

  static async getVolunteerAssignmentsForUser(userId) {
    return await Volunteer.findAll({
      where: { userId },
      include: [
        { model: Event, as: 'event', attributes: ['id', 'title', 'date'] },
      ],
    });
  }
}

export default VolunteerService;
