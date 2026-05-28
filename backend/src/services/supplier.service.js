import Supplier from '../models/supplier.model.js';
import EventSupplier from '../models/event_supplier.model.js';
import Event from '../models/event.model.js';

export class SupplierService {
  static async createSupplier(data) {
    return await Supplier.create(data);
  }

  static async getAllSuppliers() {
    return await Supplier.findAll();
  }

  static async getSupplierById(id) {
    return await Supplier.findByPk(id);
  }

  static async updateSupplier(id, data) {
    const supplier = await Supplier.findByPk(id);
    if (!supplier) return null;
    return await supplier.update(data);
  }

  static async deleteSupplier(id) {
    const supplier = await Supplier.findByPk(id);
    if (!supplier) return false;
    await supplier.destroy();
    return true;
  }

  static async assignSupplierToEvent(eventId, supplierId) {
    // Check if event and supplier exist
    const event = await Event.findByPk(eventId);
    if (!event) throw new Error('Event not found.');

    const supplier = await Supplier.findByPk(supplierId);
    if (!supplier) throw new Error('Supplier not found.');

    // Create the junction mapping
    return await EventSupplier.findOrCreate({
      where: { eventId, supplierId },
    });
  }

  static async removeSupplierFromEvent(eventId, supplierId) {
    const mapping = await EventSupplier.findOne({ where: { eventId, supplierId } });
    if (!mapping) return false;
    await mapping.destroy();
    return true;
  }

  static async getSuppliersForEvent(eventId) {
    const event = await Event.findByPk(eventId, {
      include: [
        {
          model: Supplier,
          as: 'suppliers',
          through: { attributes: [] }, // Exclude junction attributes
        },
      ],
    });
    return event ? event.suppliers : [];
  }
}

export default SupplierService;
