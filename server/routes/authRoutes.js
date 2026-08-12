import { Router } from 'express';
import { signup, login, getMe, updateProfile, addVehicle, deleteVehicle } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/vehicles', protect, addVehicle);
router.delete('/vehicles/:vehicleId', protect, deleteVehicle);

export default router;
