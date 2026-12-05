import { Router } from 'express';
import { UserRole } from '@prisma/client';
import { authenticate, authorizeRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validate';
import { asyncHandler } from '../../utils/response';
import {
  getCustomerProfileHandler,
  updateCustomerProfileHandler,
} from './customer.controller';
import { updateCustomerProfileSchema } from './customer.schema';

const router = Router();

router.use(authenticate, authorizeRoles(UserRole.CUSTOMER));

router.get('/profile', asyncHandler(getCustomerProfileHandler));
router.patch(
  '/profile',
  validateRequest({ body: updateCustomerProfileSchema }),
  asyncHandler(updateCustomerProfileHandler),
);

export default router;
