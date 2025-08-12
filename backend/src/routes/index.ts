import { Router } from 'express';
import authRoutes from './auth.routes';
import hostelRoutes from './hostel.routes';

const router = Router();

// API v1 routes
router.use('/auth', authRoutes);
router.use('/hostels', hostelRoutes);

// Health check
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
  });
});

export default router;