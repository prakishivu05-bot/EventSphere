import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Activity = sequelize.define('Activity', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
  },
  type: {
    type: DataTypes.ENUM('REGISTRATION', 'FOLLOW', 'ATTENDANCE'),
    allowNull: false,
  },
  text: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'event_id',
  },
  targetUserId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'target_user_id',
  },
}, {
  tableName: 'activities',
  underscored: true,
});

export default Activity;
