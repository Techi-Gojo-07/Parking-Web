import { Router } from 'express';
import { getConnectionState } from '../config/db.js';

const router = Router();

// GET /api/health
router.get('/health', (_req, res) => {
  const db = getConnectionState();
  const uptime = Math.floor(process.uptime());

  res.json({
    status: 'ok',
    service: 'Parking Hub API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: `${uptime}s`,
    environment: process.env.NODE_ENV || 'development',
    database: {
      state: db.stateName,
      host: db.host,
      name: db.db,
    },
  });
});

export default router;
