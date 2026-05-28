import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Event title cannot be empty.' },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: { msg: 'Please provide a valid date.' },
      isAfter: {
        args: new Date().toISOString(),
        msg: 'Event date must be in the future.',
      },
    },
  },
  venueId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'venue_id',
  },
  organizerId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'organizer_id',
    validate: {
      notEmpty: { msg: 'Organizer ID is required.' },
    },
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'Capacity must be an integer.' },
      min: { args: [1], msg: 'Capacity must be at least 1.' },
    },
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'available_seats',
    validate: {
      isInt: { msg: 'Available seats must be an integer.' },
    },
  },
  ticketPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    field: 'ticket_price',
    validate: {
      isDecimal: { msg: 'Ticket price must be a valid number.' },
      min: { args: [0.00], msg: 'Ticket price cannot be negative.' },
    },
  },
  totalRevenue: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0.00,
    field: 'total_revenue',
  },
  status: {
    type: DataTypes.ENUM('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'),
    allowNull: false,
    defaultValue: 'DRAFT',
  },
}, {
  tableName: 'events',
});

export default Event;
