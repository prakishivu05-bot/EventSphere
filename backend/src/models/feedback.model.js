import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Feedback = sequelize.define('Feedback', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'event_id',
    validate: {
      notEmpty: { msg: 'Event ID is required.' },
    },
  },
  attendeeId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'attendee_id',
    validate: {
      notEmpty: { msg: 'Attendee ID is required.' },
    },
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'Rating must be an integer.' },
      min: { args: [1], msg: 'Rating must be at least 1.' },
      max: { args: [5], msg: 'Rating cannot exceed 5.' },
    },
  },
  comments: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'feedback',
  indexes: [
    {
      unique: true,
      fields: ['event_id', 'attendee_id'],
    },
  ],
});

export default Feedback;
