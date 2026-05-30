import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Registration = sequelize.define('Registration', {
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
  registrationDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'registration_date',
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'CANCELLED'),
    allowNull: false,
    defaultValue: 'PENDING',
  },
  qrCode: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'qr_code',
  },
}, {
  tableName: 'registrations',
  indexes: [
    {
      unique: true,
      fields: ['event_id', 'attendee_id'],
    },
  ],
});

export default Registration;
