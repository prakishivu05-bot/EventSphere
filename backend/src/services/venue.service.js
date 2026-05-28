import Venue from '../models/venue.model.js';

export class VenueService {
  static async createVenue(data) {
    return await Venue.create(data);
  }

  static async getAllVenues() {
    return await Venue.findAll();
  }

  static async getVenueById(id) {
    return await Venue.findByPk(id);
  }

  static async updateVenue(id, data) {
    const venue = await Venue.findByPk(id);
    if (!venue) return null;
    return await venue.update(data);
  }

  static async deleteVenue(id) {
    const venue = await Venue.findByPk(id);
    if (!venue) return false;
    await venue.destroy();
    return true;
  }
}

export default VenueService;
