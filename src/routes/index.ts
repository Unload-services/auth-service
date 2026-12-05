import { Router } from 'express';
import { prisma } from '../config/prisma';
import adminRoutes from '../modules/admin/admin.routes';
import authRoutes from '../modules/auth/auth.routes';
import customerRoutes from '../modules/customer/customer.routes';
import driverRoutes from '../modules/driver/driver.routes';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      service: 'unload.services-auth',
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      success: false,
      service: 'unload.services-auth',
      status: 'unhealthy',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/drivers', driverRoutes);
router.use('/admin', adminRoutes);

export default router;
