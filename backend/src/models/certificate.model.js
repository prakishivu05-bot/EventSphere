import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Certificate = sequelize.define('Certificate', {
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
  certificateUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'certificate_url',
    validate: {
      isUrl: { msg: 'Please provide a valid certificate URL.' },
      notEmpty: { msg: 'Certificate URL cannot be empty.' },
    },
  },
  issuedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'issued_at',
  },
}, {
  tableName: 'certificates',
});

export default Certificate;
