import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const EventSupplier = sequelize.define('EventSupplier', {
  eventId: {
    type: DataTypes.UUID,
    primaryKey: true,
    field: 'event_id',
    references: {
      model: 'events',
      key: 'id',
    },
  },
  supplierId: {
    type: DataTypes.UUID,
    primaryKey: true,
    field: 'supplier_id',
    references: {
      model: 'suppliers',
      key: 'id',
    },
  },
}, {
  tableName: 'event_suppliers',
});

export default EventSupplier;
