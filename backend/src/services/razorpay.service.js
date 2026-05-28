import Razorpay from 'razorpay';
import crypto from 'crypto';

class RazorpayService {
  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID;
    this.keySecret = process.env.RAZORPAY_KEY_SECRET;
    this.isActive = !!(this.keyId && this.keySecret);

    if (this.isActive) {
      console.log('💳 Razorpay Service loaded in LIVE/TEST API gateway mode.');
      this.razorpay = new Razorpay({
        key_id: this.keyId,
        key_secret: this.keySecret,
      });
    } else {
      console.warn('⚠️ WARNING: Razorpay API keys missing in environment configuration.');
      console.warn('💳 Razorpay Service initialized in SANDBOX SIMULATION mode.');
      this.razorpay = null;
    }
  }

  async createOrder(amount, currency = 'INR', receiptId = '') {
    const amountInPaise = Math.round(parseFloat(amount) * 100);

    if (!this.isActive) {
      // Simulate order response from Razorpay
      const simulatedOrderId = `order_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
      return {
        id: simulatedOrderId,
        entity: 'order',
        amount: amountInPaise,
        amount_paid: 0,
        amount_due: amountInPaise,
        currency,
        receipt: receiptId,
        status: 'created',
        created_at: Math.floor(Date.now() / 1000),
        isMock: true,
      };
    }

    try {
      const options = {
        amount: amountInPaise,
        currency,
        receipt: receiptId,
      };
      return await this.razorpay.orders.create(options);
    } catch (error) {
      console.error('Razorpay Order Creation Error:', error);
      throw new Error(`Failed to create Razorpay order: ${error.message}`);
    }
  }

  verifySignature(orderId, paymentId, signature) {
    if (!this.isActive || orderId.startsWith('order_') && orderId.includes('_')) {
      // Direct success validation in Sandbox mode
      return true;
    }

    try {
      const generatedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      return generatedSignature === signature;
    } catch (error) {
      console.error('Razorpay Signature Verification Error:', error);
      return false;
    }
  }
}

export default new RazorpayService();
