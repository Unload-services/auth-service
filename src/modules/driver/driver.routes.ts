import { Router } from 'express';
import { UserRole } from '@prisma/client';
import { authenticate, authorizeRoles, requireApprovedDriver } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validate';
import { asyncHandler } from '../../utils/response';
import {
  getDriverProfileHandler,
  updateDriverAvailabilityHandler,
  updateDriverProfileHandler,
} from './driver.controller';
import {
  updateDriverAvailabilitySchema,
  updateDriverProfileSchema,
} from './driver.schema';

const router = Router();

router.use(authenticate, authorizeRoles(UserRole.DRIVER));

router.get('/profile', asyncHandler(getDriverProfileHandler));
router.patch(
  '/profile',
  validateRequest({ body: updateDriverProfileSchema }),
  asyncHandler(updateDriverProfileHandler),
);
router.patch(
  '/availability',
  requireApprovedDriver,
  validateRequest({ body: updateDriverAvailabilitySchema }),
  asyncHandler(updateDriverAvailabilityHandler),
);

export default router;
