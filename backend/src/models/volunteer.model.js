import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Volunteer = sequelize.define('Volunteer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    validate: {
      notEmpty: { msg: 'User ID is required.' },
    },
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'event_id',
    validate: {
      notEmpty: { msg: 'Event ID is required.' },
    },
  },
  roleAssigned: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'role_assigned',
    validate: {
      notEmpty: { msg: 'Assigned role is required.' },
    },
  },
  status: {
    type: DataTypes.ENUM('APPLIED', 'APPROVED', 'REJECTED'),
    allowNull: false,
    defaultValue: 'APPLIED',
  },
}, {
  tableName: 'volunteers',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'event_id'],
    },
  ],
});

export default Volunteer;
