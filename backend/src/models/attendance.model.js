import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  registrationId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'registration_id',
    unique: true,
    validate: {
      notEmpty: { msg: 'Registration ID is required.' },
    },
  },
  checkInTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'check_in_time',
  },
  status: {
    type: DataTypes.ENUM('ABSENT', 'PRESENT'),
    allowNull: false,
    defaultValue: 'ABSENT',
  },
}, {
  tableName: 'attendance',
});

export default Attendance;
