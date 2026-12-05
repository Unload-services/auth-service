import { Router } from 'express';
import { AdminLevel, UserRole } from '@prisma/client';
import { authenticate, authorizeRoles, requireAdminLevel } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validate';
import { asyncHandler } from '../../utils/response';
import {
  createAdminHandler,
  getAdminProfileHandler,
  listAuditLogsHandler,
  listPendingDriversHandler,
  listUsersHandler,
  updateUserStatusHandler,
  verifyDriverHandler,
} from './admin.controller';
import {
  createAdminSchema,
  listAuditLogsQuerySchema,
  listUsersQuerySchema,
  updateAccountStatusSchema,
  userIdParamSchema,
  verifyDriverSchema,
} from './admin.schema';

const router = Router();

router.use(authenticate, authorizeRoles(UserRole.ADMIN));

router.get('/profile', asyncHandler(getAdminProfileHandler));

router.post(
  '/admins',
  requireAdminLevel(AdminLevel.SUPER_ADMIN),
  validateRequest({ body: createAdminSchema }),
  asyncHandler(createAdminHandler),
);

router.get(
  '/users',
  validateRequest({ query: listUsersQuerySchema }),
  asyncHandler(listUsersHandler),
);

router.patch(
  '/users/:userId/status',
  validateRequest({ params: userIdParamSchema, body: updateAccountStatusSchema }),
  asyncHandler(updateUserStatusHandler),
);

router.get('/drivers/pending', asyncHandler(listPendingDriversHandler));

router.patch(
  '/drivers/:userId/verification',
  requireAdminLevel(
    AdminLevel.SUPER_ADMIN,
    AdminLevel.OPERATIONS_ADMIN,
    AdminLevel.FLEET_MANAGER,
  ),
  validateRequest({ params: userIdParamSchema, body: verifyDriverSchema }),
  asyncHandler(verifyDriverHandler),
);

router.get(
  '/audit-logs',
  validateRequest({ query: listAuditLogsQuerySchema }),
  asyncHandler(listAuditLogsHandler),
);

export default router;
