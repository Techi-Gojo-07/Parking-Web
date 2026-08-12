import { Router } from 'express';
import { getParkings, getParkingById, toggleFavorite } from '../controllers/parkingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getParkings);
router.get('/:id', getParkingById);
router.post('/:id/favorite', protect, toggleFavorite);

export default router;
