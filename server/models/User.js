import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const VehicleSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, uppercase: true, trim: true },
  vehicleType: { 
    type: String, 
    enum: ['2W', '3W', '4W', '6W', '8W', '10W', '12W'],
    default: '4W'
  },
  model: { type: String, default: 'Standard Vehicle' },
  nickname: { type: String, default: 'My Vehicle' },
  isDefault: { type: Boolean, default: false }
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  phone: { type: String, default: '' },
  vehicles: [VehicleSchema],
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parking' }]
}, {
  timestamps: true
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', UserSchema);
