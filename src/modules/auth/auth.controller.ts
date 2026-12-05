import { Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { sendCreated, sendSuccess } from '../../utils/response';
import {
  changePassword,
  loginByRole,
  logout,
  logoutAll,
  refreshSession,
  registerCustomer,
  registerDriver,
  requestPasswordReset,
  RequestContext,
  resetPassword,
} from './auth.service';
import { UnifiedLoginInput } from './auth.schema';

function extractContext(req: Request): RequestContext {
  return {
    ipAddress: req.ip ?? req.socket.remoteAddress ?? null,
    userAgent: req.get('user-agent') ?? null,
  };
}

export async function registerCustomerHandler(req: Request, res: Response): Promise<void> {
  const result = await registerCustomer(req.body, extractContext(req));
  sendCreated(res, result, 'Customer registered successfully');
}

export async function registerDriverHandler(req: Request, res: Response): Promise<void> {
  const result = await registerDriver(req.body, extractContext(req));
  sendCreated(res, result, 'Driver registered successfully. Verification is pending admin review.');
}

export async function customerLoginHandler(req: Request, res: Response): Promise<void> {
  const result = await loginByRole(UserRole.CUSTOMER, req.body, extractContext(req));
  sendSuccess(res, result, 'Customer logged in successfully');
}

export async function driverLoginHandler(req: Request, res: Response): Promise<void> {
  const result = await loginByRole(UserRole.DRIVER, req.body, extractContext(req));
  sendSuccess(res, result, 'Driver logged in successfully');
}

export async function adminLoginHandler(req: Request, res: Response): Promise<void> {
  const result = await loginByRole(UserRole.ADMIN, req.body, extractContext(req));
  sendSuccess(res, result, 'Admin logged in successfully');
}

export async function unifiedLoginHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as UnifiedLoginInput;
  const result = await loginByRole(body.role, body, extractContext(req));
  sendSuccess(res, result, `${body.role} logged in successfully`);
}

export async function refreshTokenHandler(req: Request, res: Response): Promise<void> {
  const result = await refreshSession(req.body.refreshToken, extractContext(req));
  sendSuccess(res, result, 'Session refreshed successfully');
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  const user = req.user!;
  await logout(user.id, user.role, req.body.refreshToken, extractContext(req));
  sendSuccess(res, null, 'Logged out successfully');
}

export async function logoutAllHandler(req: Request, res: Response): Promise<void> {
  const user = req.user!;
  await logoutAll(user.id, user.role, extractContext(req));
  sendSuccess(res, null, 'Logged out from all sessions');
}

export async function meHandler(req: Request, res: Response): Promise<void> {
  sendSuccess(res, { user: req.user }, 'Authenticated user profile');
}

export async function changePasswordHandler(req: Request, res: Response): Promise<void> {
  const user = req.user!;
  await changePassword(
    user.id,
    req.body.currentPassword,
    req.body.newPassword,
    extractContext(req),
  );
  sendSuccess(res, null, 'Password updated successfully. Please log in again.');
}

export async function forgotPasswordHandler(req: Request, res: Response): Promise<void> {
  const result = await requestPasswordReset(req.body.email, req.body.role, extractContext(req));
  sendSuccess(
    res,
    result,
    'If an account exists for that email and role, password reset instructions have been generated.',
  );
}

export async function resetPasswordHandler(req: Request, res: Response): Promise<void> {
  await resetPassword(req.body.token, req.body.newPassword, extractContext(req));
  sendSuccess(res, null, 'Password reset successfully');
}
