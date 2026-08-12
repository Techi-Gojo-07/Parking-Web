import User from '../models/User.js';
import Parking from '../models/Parking.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import AdminSettings from '../models/AdminSettings.js';

export const getAdminStats = async (req, res) => {
  const totalParkings = await Parking.countDocuments();
  const totalBookings = await Booking.countDocuments();
  const activeBookings = await Booking.countDocuments({ status: { $in: ['pending', 'confirmed', 'active'] } });
  const totalUsers = await User.countDocuments({ role: 'user' });

  const revenueResult = await Payment.aggregate([
    { $match: { status: 'success' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  const totalRevenue = revenueResult[0]?.total || 0;

  const recentBookings = await Booking.find()
    .populate('user', 'name email phone')
    .populate('parking', 'name city state code')
    .sort({ createdAt: -1 })
    .limit(10);

  const settings = await AdminSettings.findOne({ key: 'global_config' });

  res.json({
    status: 'success',
    stats: {
      totalParkings,
      totalBookings,
      activeBookings,
      totalUsers,
      totalRevenue
    },
    recentBookings,
    settings
  });
};

export const createParking = async (req, res) => {
  const parkingData = req.body;
  if (!parkingData.name || !parkingData.code || !parkingData.city || !parkingData.state) {
    return res.status(400).json({ status: 'error', message: 'Name, code, city and state are required' });
  }

  const existing = await Parking.findOne({ code: parkingData.code });
  if (existing) {
    return res.status(400).json({ status: 'error', message: 'Parking code already exists' });
  }

  const parking = await Parking.create(parkingData);
  res.status(201).json({ status: 'success', parking });
};

export const updateParking = async (req, res) => {
  const parking = await Parking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!parking) {
    return res.status(404).json({ status: 'error', message: 'Parking facility not found' });
  }
  res.json({ status: 'success', parking });
};

export const deleteParking = async (req, res) => {
  const parking = await Parking.findByIdAndDelete(req.params.id);
  if (!parking) {
    return res.status(404).json({ status: 'error', message: 'Parking facility not found' });
  }
  res.json({ status: 'success', message: 'Parking facility deleted' });
};

export const updateSettings = async (req, res) => {
  const { bookingGracePeriodMinutes, serviceFeeINR, taxPercentage, cancellationRules, demoMode } = req.body;

  const settings = await AdminSettings.findOneAndUpdate(
    { key: 'global_config' },
    {
      bookingGracePeriodMinutes: bookingGracePeriodMinutes ?? 15,
      serviceFeeINR: serviceFeeINR ?? 15,
      taxPercentage: taxPercentage ?? 18,
      ...(cancellationRules && { cancellationRules }),
      ...(demoMode !== undefined && { demoMode })
    },
    { upsert: true, new: true }
  );

  res.json({ status: 'success', settings });
};

export const getSettings = async (req, res) => {
  const settings = await AdminSettings.findOne({ key: 'global_config' }) || {};
  res.json({ status: 'success', settings });
};
