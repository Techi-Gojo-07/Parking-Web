import { Router } from 'express';
import { createBookingLock, getUserBookings, getBookingById, cancelBooking } from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/lock', protect, createBookingLock);
router.get('/my-bookings', protect, getUserBookings);
router.get('/:id', protect, getBookingById);
router.post('/:id/cancel', protect, cancelBooking);

export default router;
