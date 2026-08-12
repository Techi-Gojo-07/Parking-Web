import Booking from '../models/Booking.js';
import Parking from '../models/Parking.js';
import Payment from '../models/Payment.js';
import Refund from '../models/Refund.js';
import AdminSettings from '../models/AdminSettings.js';
import { calculateParkingPrice } from '../utils/pricing.js';

// Auto-cleanup helper for expired 15-minute slot locks
export const cleanupExpiredBookings = async () => {
  try {
    const now = new Date();
    const expiredBookings = await Booking.find({
      status: 'pending',
      lockExpiresAt: { $lt: now }
    });

    for (const b of expiredBookings) {
      b.status = 'expired';
      b.paymentStatus = 'failed';
      await b.save();

      // Release slot in Parking
      const parking = await Parking.findById(b.parking);
      if (parking) {
        let slotFound = false;
        for (const floor of parking.floors) {
          const slot = floor.slots.find(s => s.slotNumber === b.slotNumber);
          if (slot && (slot.status === 'reserved' || slot.currentBooking?.toString() === b._id.toString())) {
            slot.status = 'available';
            slot.currentBooking = null;
            slot.lockExpiresAt = null;
            slotFound = true;
            break;
          }
        }
        if (slotFound) {
          parking.availableSlots = Math.min(parking.totalSlots, parking.availableSlots + 1);
          await parking.save();
        }
      }
    }
  } catch (err) {
    console.error('Error in cleanupExpiredBookings:', err.message);
  }
};

export const createBookingLock = async (req, res) => {
  await cleanupExpiredBookings();

  const { parkingId, floorName, slotNumber, vehicleType, vehiclePlate, entryTime, exitTime, durationHours } = req.body;

  if (!parkingId || !slotNumber || !vehiclePlate || !entryTime || !exitTime) {
    return res.status(400).json({ status: 'error', message: 'Missing required booking fields' });
  }

  const parking = await Parking.findById(parkingId);
  if (!parking) {
    return res.status(404).json({ status: 'error', message: 'Parking facility not found' });
  }

  // Find target floor & slot
  let targetFloor = null;
  let targetSlot = null;

  for (const f of parking.floors) {
    if (!floorName || f.floorName === floorName) {
      const s = f.slots.find(x => x.slotNumber === slotNumber);
      if (s) {
        targetFloor = f;
        targetSlot = s;
        break;
      }
    }
  }

  if (!targetSlot) {
    return res.status(404).json({ status: 'error', message: `Slot ${slotNumber} not found in this parking facility` });
  }

  // Check concurrent reservation lock
  const now = new Date();
  if (targetSlot.status === 'occupied' || (targetSlot.status === 'reserved' && targetSlot.lockExpiresAt && targetSlot.lockExpiresAt > now)) {
    return res.status(409).json({ 
      status: 'error', 
      message: `Slot ${slotNumber} is currently locked or reserved by another driver. Please choose an available slot.` 
    });
  }

  // Fetch admin grace period settings
  const settings = await AdminSettings.findOne({ key: 'global_config' }) || {};
  const graceMinutes = settings.bookingGracePeriodMinutes || 15;
  const lockExpiresAt = new Date(Date.now() + graceMinutes * 60 * 1000);

  // Price calculation
  const parsedEntry = new Date(entryTime);
  const parsedExit = new Date(exitTime);
  const hours = durationHours || Math.max(1, Math.ceil((parsedExit - parsedEntry) / (1000 * 60 * 60)));

  const pricing = calculateParkingPrice({
    baseHourlyRate: parking.baseHourlyRate,
    vehicleType: vehicleType || '4W',
    durationHours: hours,
    serviceFee: settings.serviceFeeINR || 15,
    taxPercentage: settings.taxPercentage || 18
  });

  const bookingNumber = `PH-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Create pending booking
  const booking = await Booking.create({
    bookingNumber,
    user: req.user._id,
    parking: parking._id,
    floorName: targetFloor.floorName,
    slotNumber: targetSlot.slotNumber,
    vehicleType: vehicleType || '4W',
    vehiclePlate: vehiclePlate.toUpperCase(),
    entryTime: parsedEntry,
    exitTime: parsedExit,
    durationHours: hours,
    baseAmount: pricing.baseAmount,
    serviceFee: pricing.serviceFee,
    taxAmount: pricing.taxAmount,
    discountAmount: 0,
    totalAmount: pricing.totalAmount,
    status: 'pending',
    paymentStatus: 'pending',
    lockExpiresAt,
    qrCodeData: `PARKINGHUB:${bookingNumber}:${targetSlot.slotNumber}:${vehiclePlate.toUpperCase()}`,
    isDemo: true
  });

  // Lock slot in DB
  targetSlot.status = 'reserved';
  targetSlot.currentBooking = booking._id;
  targetSlot.lockExpiresAt = lockExpiresAt;
  parking.availableSlots = Math.max(0, parking.availableSlots - 1);
  await parking.save();

  res.status(201).json({
    status: 'success',
    message: `Slot ${slotNumber} reserved for ${graceMinutes} minutes. Complete payment to confirm.`,
    booking,
    pricing,
    lockExpiresAt,
    remainingSeconds: Math.floor((lockExpiresAt - Date.now()) / 1000)
  });
};

export const getUserBookings = async (req, res) => {
  await cleanupExpiredBookings();

  const bookings = await Booking.find({ user: req.user._id })
    .populate('parking', 'name address city state code location image')
    .sort({ createdAt: -1 });

  res.json({ status: 'success', bookings });
};

export const getBookingById = async (req, res) => {
  await cleanupExpiredBookings();

  const booking = await Booking.findById(req.params.id)
    .populate('parking', 'name address city state code location image floors');

  if (!booking) {
    return res.status(404).json({ status: 'error', message: 'Booking not found' });
  }

  res.json({ status: 'success', booking });
};

export const cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ status: 'error', message: 'Booking not found' });
  }

  if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ status: 'error', message: 'Unauthorized' });
  }

  if (['cancelled', 'expired', 'completed'].includes(booking.status)) {
    return res.status(400).json({ status: 'error', message: `Cannot cancel a booking in '${booking.status}' status` });
  }

  // Cancellation Policy calculation
  const now = new Date();
  const entryTime = new Date(booking.entryTime);
  const hoursUntilEntry = (entryTime - now) / (1000 * 60 * 60);

  let refundPercentage = 0;
  if (hoursUntilEntry > 24) {
    refundPercentage = 100;
  } else if (hoursUntilEntry >= 6) {
    refundPercentage = 75;
  } else if (hoursUntilEntry > 0) {
    refundPercentage = 50;
  } else {
    refundPercentage = 0; // After start time
  }

  const refundAmount = Math.round((booking.totalAmount * refundPercentage) / 100);

  booking.status = 'cancelled';
  await booking.save();

  // Release slot
  const parking = await Parking.findById(booking.parking);
  if (parking) {
    for (const f of parking.floors) {
      const s = f.slots.find(x => x.slotNumber === booking.slotNumber);
      if (s) {
        s.status = 'available';
        s.currentBooking = null;
        s.lockExpiresAt = null;
        parking.availableSlots = Math.min(parking.totalSlots, parking.availableSlots + 1);
        await parking.save();
        break;
      }
    }
  }

  // Create refund record if paid
  let refundRecord = null;
  if (booking.paymentStatus === 'paid' && refundAmount > 0) {
    const payment = await Payment.findOne({ booking: booking._id });
    refundRecord = await Refund.create({
      booking: booking._id,
      payment: payment ? payment._id : null,
      user: booking.user,
      amount: refundAmount,
      refundPercentage,
      reason: req.body.reason || 'User cancelled reservation',
      status: 'processed',
      refundTxnId: `REF-${Date.now().toString().slice(-8)}`,
      isDemoPolicy: true
    });
    booking.paymentStatus = 'refunded';
    await booking.save();
  }

  res.json({
    status: 'success',
    message: `Booking cancelled successfully (${refundPercentage}% refund: ₹${refundAmount})`,
    booking,
    refund: refundRecord,
    cancellationPolicy: {
      hoursUntilEntry: Math.max(0, Math.round(hoursUntilEntry * 10) / 10),
      refundPercentage,
      refundAmount,
      ruleApplied: hoursUntilEntry > 24 ? '>24 hrs (100%)' : hoursUntilEntry >= 6 ? '6-24 hrs (75%)' : hoursUntilEntry > 0 ? '<6 hrs (50%)' : 'After start (0%)'
    }
  });
};
