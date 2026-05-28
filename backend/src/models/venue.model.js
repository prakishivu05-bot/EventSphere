import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Venue = sequelize.define('Venue', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Venue name cannot be empty.' },
    },
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Venue address cannot be empty.' },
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
  facilities: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'venues',
});

export default Venue;
