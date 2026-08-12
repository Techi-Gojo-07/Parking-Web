import mongoose from 'mongoose';

const SlotSchema = new mongoose.Schema({
  slotNumber: { type: String, required: true },
  slotType: { 
    type: String, 
    enum: ['2W', '3W', '4W', 'Heavy', 'EV'],
    default: '4W'
  },
  status: { 
    type: String, 
    enum: ['available', 'reserved', 'occupied', 'disabled'], 
    default: 'available' 
  },
  currentBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
  lockExpiresAt: { type: Date, default: null }
});

const FloorSchema = new mongoose.Schema({
  floorNumber: { type: Number, required: true },
  floorName: { type: String, required: true }, // e.g. "Basement 1 (B1)", "Ground Floor (G)"
  totalSlots: { type: Number, default: 20 },
  slots: [SlotSchema]
});

const ParkingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true, enum: ['Tamil Nadu', 'Kerala'] },
  zipCode: { type: String, default: '' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  baseHourlyRate: { type: Number, required: true, default: 40 }, // in INR
  vehiclePricingFactors: {
    '2W': { type: Number, default: 0.5 },
    '3W': { type: Number, default: 0.75 },
    '4W': { type: Number, default: 1.0 },
    '6W': { type: Number, default: 1.8 },
    '8W': { type: Number, default: 2.2 },
    '10W': { type: Number, default: 2.8 },
    '12W': { type: Number, default: 3.5 }
  },
  totalSlots: { type: Number, required: true, default: 60 },
  availableSlots: { type: Number, required: true, default: 60 },
  rating: { type: Number, default: 4.8 },
  totalReviews: { type: Number, default: 120 },
  amenities: {
    isEV: { type: Boolean, default: true },
    isCovered: { type: Boolean, default: true },
    hasCCTV: { type: Boolean, default: true },
    is24x7: { type: Boolean, default: true },
    isValet: { type: Boolean, default: false }
  },
  floors: [FloorSchema],
  image: { type: String, default: '' },
  isDemoData: { type: Boolean, default: true }
}, {
  timestamps: true
});

ParkingSchema.index({ location: '2dsphere' });

export default mongoose.model('Parking', ParkingSchema);
