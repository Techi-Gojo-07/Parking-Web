import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
  bookingNumber: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parking: { type: mongoose.Schema.Types.ObjectId, ref: 'Parking', required: true },
  floorName: { type: String, required: true },
  slotNumber: { type: String, required: true },
  vehicleType: { 
    type: String, 
    enum: ['2W', '3W', '4W', '6W', '8W', '10W', '12W'],
    default: '4W'
  },
  vehiclePlate: { type: String, required: true, uppercase: true },
  entryTime: { type: Date, required: true },
  exitTime: { type: Date, required: true },
  durationHours: { type: Number, required: true },
  baseAmount: { type: Number, required: true },
  serviceFee: { type: Number, required: true, default: 15 },
  taxAmount: { type: Number, required: true, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'auto_cancelled', 'expired'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  lockExpiresAt: { type: Date, required: true },
  qrCodeData: { type: String, default: '' },
  isDemo: { type: Boolean, default: true }
}, {
  timestamps: true
});

BookingSchema.index({ status: 1, lockExpiresAt: 1 });

export default mongoose.model('Booking', BookingSchema);
