import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  registrationId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'registration_id',
    validate: {
      notEmpty: { msg: 'Registration ID is required.' },
    },
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: { msg: 'Amount must be a decimal number.' },
      min: { args: [0.01], msg: 'Amount must be greater than zero.' },
    },
  },
  paymentDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'payment_date',
  },
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'payment_method',
    validate: {
      notEmpty: { msg: 'Payment method is required.' },
    },
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
    allowNull: false,
    defaultValue: 'PENDING',
  },
  transactionId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: { msg: 'Transaction ID must be unique.' },
    field: 'transaction_id',
    validate: {
      notEmpty: { msg: 'Transaction ID is required.' },
    },
  },
}, {
  tableName: 'payments',
});

export default Payment;
