import Feedback from '../models/feedback.model.js';
import Registration from '../models/registration.model.js';
import User from '../models/user.model.js';
import sequelize from '../config/database.js';

export class FeedbackService {
  static async createFeedback(data) {
    // Verify user was a registered attendee for this event
    const registration = await Registration.findOne({
      where: {
        eventId: data.eventId,
        attendeeId: data.attendeeId,
        status: 'CONFIRMED',
      },
    });

    if (!registration) {
      throw new Error('You must be a confirmed attendee of this event to leave feedback.');
    }

    return await Feedback.create(data);
  }

  static async getFeedbackForEvent(eventId) {
    return await Feedback.findAll({
      where: { eventId },
      include: [
        { model: User, as: 'attendee', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  static async getAverageRatingForEvent(eventId) {
    const result = await Feedback.findOne({
      where: { eventId },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalFeedback'],
      ],
      raw: true,
    });

    return {
      eventId,
      averageRating: result ? parseFloat(parseFloat(result.averageRating || 0).toFixed(2)) : 0.00,
      totalFeedback: result ? parseInt(result.totalFeedback || 0) : 0,
    };
  }
}

export default FeedbackService;
