import mongoose from 'mongoose';

const RefundSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  refundPercentage: { type: Number, required: true },
  reason: { type: String, default: 'User requested cancellation' },
  status: {
    type: String,
    enum: ['pending', 'processed', 'failed'],
    default: 'processed'
  },
  refundTxnId: { type: String, required: true },
  isDemoPolicy: { type: Boolean, default: true }
}, {
  timestamps: true
});

export default mongoose.model('Refund', RefundSchema);
