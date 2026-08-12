import { Router } from 'express';
import { getAdminStats, createParking, updateParking, deleteParking, updateSettings, getSettings } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.post('/parkings', createParking);
router.put('/parkings/:id', updateParking);
router.delete('/parkings/:id', deleteParking);

export default router;
