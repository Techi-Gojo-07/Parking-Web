import { Router } from 'express';
import { processPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/process', protect, processPayment);

export default router;
