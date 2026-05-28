import Payment from '../models/payment.model.js';
import Registration from '../models/registration.model.js';
import Event from '../models/event.model.js';
import User from '../models/user.model.js';
import sequelize from '../config/database.js';
import RazorpayService from './razorpay.service.js';

export class PaymentService {
  /**
   * Creates a payment order with Razorpay or Sandbox Simulation
   */
  static async createRazorpayOrder(registrationId, amount) {
    const registration = await Registration.findByPk(registrationId, {
      include: [{ model: Event, as: 'event' }],
    });

    if (!registration) {
      throw new Error('Registration record not found.');
    }

    if (parseFloat(amount) !== parseFloat(registration.event.ticketPrice)) {
      throw new Error(`Invalid payment amount. Ticket price is ${registration.event.ticketPrice}.`);
    }

    // Generate an order
    const order = await RazorpayService.createOrder(amount, 'INR', `rcpt_${registrationId.substring(0, 8)}`);

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      registrationId,
      isMock: !!order.isMock,
    };
  }

  /**
   * Verifies Razorpay/Sandbox signatures and records successful transactions
   */
  static async verifyRazorpayPayment(data) {
    const { registrationId, razorpayOrderId, razorpayPaymentId, razorpaySignature, isMock } = data;

    // Verify signature
    const isValid = RazorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      throw new Error('Invalid payment signature verification failed.');
    }

    const registration = await Registration.findByPk(registrationId, {
      include: [{ model: Event, as: 'event' }],
    });

    if (!registration) {
      throw new Error('Registration record not found for payment mapping.');
    }

    // Check if payment already recorded for this registration
    const existingPayment = await Payment.findOne({ where: { registrationId } });
    if (existingPayment && existingPayment.status === 'COMPLETED') {
      return existingPayment;
    }

    const amount = registration.event.ticketPrice;

    // Record the payment
    const payment = await Payment.create({
      registrationId,
      amount,
      paymentMethod: isMock ? 'DEMO_SANDBOX' : 'RAZORPAY',
      status: 'COMPLETED',
      transactionId: razorpayPaymentId || `txn_mock_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    });

    // SQLite triggers replication
    if (sequelize.options.dialect === 'sqlite') {
      await Registration.update({ status: 'CONFIRMED' }, { where: { id: registrationId } });
      const event = await Event.findByPk(registration.eventId);
      await event.update({
        availableSeats: Math.max(0, event.availableSeats - 1),
        totalRevenue: parseFloat(event.totalRevenue || 0) + parseFloat(amount)
      });
    }

    return payment;
  }

  /**
   * Process a legacy/direct simulated payment
   */
  static async processPayment(data) {
    const registration = await Registration.findByPk(data.registrationId, {
      include: [{ model: Event, as: 'event' }],
    });

    if (!registration) {
      throw new Error('Registration record not found.');
    }

    if (parseFloat(data.amount) !== parseFloat(registration.event.ticketPrice)) {
      throw new Error(`Invalid payment amount. Ticket price is ${registration.event.ticketPrice}.`);
    }

    const transactionId = data.transactionId || `txn_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const payment = await Payment.create({
      ...data,
      transactionId,
      status: data.status || 'COMPLETED',
    });

    // SQLite triggers replication
    if (sequelize.options.dialect === 'sqlite' && payment.status === 'COMPLETED') {
      await Registration.update({ status: 'CONFIRMED' }, { where: { id: data.registrationId } });
      const event = await Event.findByPk(registration.eventId);
      await event.update({
        availableSeats: Math.max(0, event.availableSeats - 1),
        totalRevenue: parseFloat(event.totalRevenue || 0) + parseFloat(data.amount)
      });
    }

    return payment;
  }

  static async getAllPayments(filters = {}) {
    const whereClause = {};
    if (filters.status) {
      whereClause.status = filters.status;
    }

    return await Payment.findAll({
      where: whereClause,
      include: [
        {
          model: Registration,
          as: 'registration',
          include: [
            { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
            { model: Event, as: 'event', attributes: ['id', 'title', 'ticketPrice'] },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  static async getPaymentById(id) {
    return await Payment.findByPk(id, {
      include: [
        {
          model: Registration,
          as: 'registration',
          include: [
            { model: User, as: 'attendee', attributes: ['id', 'name', 'email'] },
            { model: Event, as: 'event', attributes: ['id', 'title', 'ticketPrice'] },
          ],
        },
      ],
    });
  }

  static async refundPayment(id) {
    const payment = await Payment.findByPk(id);
    if (!payment) {
      throw new Error('Payment record not found.');
    }

    if (payment.status !== 'COMPLETED') {
      throw new Error('Can only refund completed payments.');
    }

    const updatedPayment = await payment.update({ status: 'REFUNDED' });

    // SQLite triggers replication
    if (sequelize.options.dialect === 'sqlite') {
      await Registration.update({ status: 'CANCELLED' }, { where: { id: payment.registrationId } });
      
      const reg = await Registration.findByPk(payment.registrationId);
      const event = await Event.findByPk(reg.eventId);
      await event.update({
        availableSeats: Math.min(event.capacity, event.availableSeats + 1),
        totalRevenue: Math.max(0, parseFloat(event.totalRevenue || 0) - parseFloat(payment.amount))
      });
    }

    return updatedPayment;
  }

  /**
   * Generates transaction logs as a CSV file string
   */
  static async exportPaymentsCSV() {
    const payments = await this.getAllPayments();
    
    // Define headers
    let csvContent = 'Payment ID,Transaction ID,Attendee Name,Attendee Email,Event Title,Amount,Payment Date,Payment Method,Status\n';
    
    // Add rows
    payments.forEach(p => {
      const attendee = p.registration?.attendee;
      const event = p.registration?.event;
      
      const row = [
        p.id,
        p.transactionId,
        `"${(attendee?.name || 'N/A').replace(/"/g, '""')}"`,
        attendee?.email || 'N/A',
        `"${(event?.title || 'N/A').replace(/"/g, '""')}"`,
        p.amount,
        p.paymentDate.toISOString(),
        p.paymentMethod,
        p.status
      ];
      csvContent += row.join(',') + '\n';
    });

    return csvContent;
  }
}

export default PaymentService;
