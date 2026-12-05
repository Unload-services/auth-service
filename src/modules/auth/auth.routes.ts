import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authRateLimiter, strictAuthRateLimiter } from '../../middleware/rateLimit';
import { validateRequest } from '../../middleware/validate';
import { asyncHandler } from '../../utils/response';
import {
  adminLoginHandler,
  changePasswordHandler,
  customerLoginHandler,
  driverLoginHandler,
  forgotPasswordHandler,
  logoutAllHandler,
  logoutHandler,
  meHandler,
  refreshTokenHandler,
  registerCustomerHandler,
  registerDriverHandler,
  resetPasswordHandler,
  unifiedLoginHandler,
} from './auth.controller';
import {
  changePasswordSchema,
  customerRegisterSchema,
  driverRegisterSchema,
  forgotPasswordSchema,
  logoutSchema,
  refreshTokenSchema,
  resetPasswordSchema,
  roleLoginSchema,
  unifiedLoginSchema,
} from './auth.schema';

const router = Router();

// Customer registration & login
router.post(
  '/customer/register',
  authRateLimiter,
  validateRequest({ body: customerRegisterSchema }),
  asyncHandler(registerCustomerHandler),
);
router.post(
  '/customer/login',
  authRateLimiter,
  validateRequest({ body: roleLoginSchema }),
  asyncHandler(customerLoginHandler),
);

// Driver registration & login
router.post(
  '/driver/register',
  authRateLimiter,
  validateRequest({ body: driverRegisterSchema }),
  asyncHandler(registerDriverHandler),
);
router.post(
  '/driver/login',
  authRateLimiter,
  validateRequest({ body: roleLoginSchema }),
  asyncHandler(driverLoginHandler),
);

// Admin login (admins are provisioned by seed or SUPER_ADMIN)
router.post(
  '/admin/login',
  strictAuthRateLimiter,
  validateRequest({ body: roleLoginSchema }),
  asyncHandler(adminLoginHandler),
);

// Unified login endpoint (accepts role: CUSTOMER | DRIVER | ADMIN)
router.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: unifiedLoginSchema }),
  asyncHandler(unifiedLoginHandler),
);

// Session management
router.post(
  '/refresh',
  authRateLimiter,
  validateRequest({ body: refreshTokenSchema }),
  asyncHandler(refreshTokenHandler),
);
router.post(
  '/logout',
  authenticate,
  validateRequest({ body: logoutSchema }),
  asyncHandler(logoutHandler),
);
router.post('/logout-all', authenticate, asyncHandler(logoutAllHandler));
router.get('/me', authenticate, asyncHandler(meHandler));

// Password management
router.post(
  '/change-password',
  authenticate,
  strictAuthRateLimiter,
  validateRequest({ body: changePasswordSchema }),
  asyncHandler(changePasswordHandler),
);
router.post(
  '/forgot-password',
  strictAuthRateLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler(forgotPasswordHandler),
);
router.post(
  '/reset-password',
  strictAuthRateLimiter,
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler(resetPasswordHandler),
);

export default router;
