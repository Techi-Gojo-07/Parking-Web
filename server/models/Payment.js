import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Card', 'Net Banking', 'Wallet'],
    required: true
  },
  transactionId: { type: String, required: true, unique: true },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed'],
    default: 'pending'
  },
  isDemoSimulation: { type: Boolean, default: true }
}, {
  timestamps: true
});

export default mongoose.model('Payment', PaymentSchema);
