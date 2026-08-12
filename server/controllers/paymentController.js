import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Parking from '../models/Parking.js';

export const processPayment = async (req, res) => {
  const { bookingId, paymentMethod } = req.body;

  if (!bookingId || !paymentMethod) {
    return res.status(400).json({ status: 'error', message: 'Booking ID and payment method are required' });
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    return res.status(404).json({ status: 'error', message: 'Booking not found' });
  }

  if (booking.status === 'expired') {
    return res.status(400).json({ status: 'error', message: '15-minute reservation lock has expired. Please select a slot again.' });
  }

  if (booking.paymentStatus === 'paid') {
    return res.status(400).json({ status: 'error', message: 'Booking has already been paid' });
  }

  // Simulated Payment Abstraction
  const transactionId = `TXN-${paymentMethod.toUpperCase().replace(/\s+/g, '')}-${Date.now().toString().slice(-8)}`;

  const payment = await Payment.create({
    booking: booking._id,
    user: req.user._id,
    amount: booking.totalAmount,
    paymentMethod,
    transactionId,
    status: 'success',
    isDemoSimulation: true
  });

  booking.paymentStatus = 'paid';
  booking.status = 'confirmed';
  await booking.save();

  // Mark slot as occupied/confirmed in Parking
  const parking = await Parking.findById(booking.parking);
  if (parking) {
    for (const f of parking.floors) {
      const s = f.slots.find(x => x.slotNumber === booking.slotNumber);
      if (s) {
        s.status = 'occupied';
        await parking.save();
        break;
      }
    }
  }

  res.json({
    status: 'success',
    message: `Payment of ₹${booking.totalAmount} processed successfully via ${paymentMethod} (Simulated Demo)`,
    payment,
    booking
  });
};
