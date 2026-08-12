import mongoose from 'mongoose';

const AdminSettingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'global_config' },
  bookingGracePeriodMinutes: { type: Number, default: 15 },
  serviceFeeINR: { type: Number, default: 15 },
  taxPercentage: { type: Number, default: 18 }, // 18% GST
  cancellationRules: {
    moreThan24h: { type: Number, default: 100 },
    sixTo24h: { type: Number, default: 75 },
    lessThan6h: { type: Number, default: 50 },
    afterStart: { type: Number, default: 0 }
  },
  demoMode: { type: Boolean, default: true }
}, {
  timestamps: true
});

export default mongoose.model('AdminSettings', AdminSettingsSchema);
