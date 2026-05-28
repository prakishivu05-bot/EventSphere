import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const RefreshToken = sequelize.define('RefreshToken', {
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
  token: {
    type: DataTypes.STRING(512),
    allowNull: false,
    unique: { msg: 'Refresh token must be unique.' },
    validate: {
      notEmpty: { msg: 'Token string is required.' },
    },
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expires_at',
  },
  isRevoked: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_revoked',
  },
}, {
  tableName: 'refresh_tokens',
});

export default RefreshToken;
