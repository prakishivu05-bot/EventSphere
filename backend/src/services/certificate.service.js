import Certificate from '../models/certificate.model.js';
import Registration from '../models/registration.model.js';
import Event from '../models/event.model.js';
import User from '../models/user.model.js';

export class CertificateService {
  static async getAttendeeCertificates(attendeeId) {
    return await Certificate.findAll({
      include: [
        {
          model: Registration,
          as: 'registration',
          where: { attendeeId },
          include: [
            { model: Event, as: 'event', attributes: ['id', 'title', 'date'] },
          ],
        },
      ],
    });
  }

  static async getCertificateById(id) {
    return await Certificate.findByPk(id, {
      include: [
        {
          model: Registration,
          as: 'registration',
          include: [
            { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
            { model: Event, as: 'event', attributes: ['id', 'title', 'date'] },
          ],
        },
      ],
    });
  }

  static async createCertificate(registrationId, certificateUrl) {
    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      throw new Error('Registration not found.');
    }
    return await Certificate.create({
      registrationId,
      certificateUrl,
    });
  }
}

export default CertificateService;
