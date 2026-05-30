import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Follower = sequelize.define('Follower', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  followerId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'follower_id',
  },
  organizerId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'organizer_id',
  },
}, {
  tableName: 'followers',
  indexes: [
    {
      unique: true,
      fields: ['follower_id', 'organizer_id'],
    },
  ],
});

export default Follower;
