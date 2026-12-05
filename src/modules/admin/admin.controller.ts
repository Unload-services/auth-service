import { Request, Response } from 'express';
import { sendCreated, sendSuccess } from '../../utils/response';
import { RequestContext } from '../auth/auth.service';
import {
  createAdminAccount,
  listAuditLogs,
  listPendingDrivers,
  listUsers,
  updateUserAccountStatus,
  verifyDriverAccount,
} from './admin.service';
import { ListAuditLogsQuery, ListUsersQuery } from './admin.schema';

function extractContext(req: Request): RequestContext {
  return {
    ipAddress: req.ip ?? req.socket.remoteAddress ?? null,
    userAgent: req.get('user-agent') ?? null,
  };
}

export async function getAdminProfileHandler(req: Request, res: Response): Promise<void> {
  sendSuccess(res, { user: req.user }, 'Admin profile fetched successfully');
}

export async function createAdminHandler(req: Request, res: Response): Promise<void> {
  const admin = await createAdminAccount(req.user!.id, req.body, extractContext(req));
  sendCreated(res, { user: admin }, 'Admin account created successfully');
}

export async function listUsersHandler(req: Request, res: Response): Promise<void> {
  const result = await listUsers(req.query as unknown as ListUsersQuery);
  sendSuccess(res, result, 'Users fetched successfully');
}

export async function updateUserStatusHandler(req: Request, res: Response): Promise<void> {
  const user = await updateUserAccountStatus(
    req.user!.id,
    req.user!.adminProfile!.adminLevel,
    String(req.params.userId),
    req.body,
    extractContext(req),
  );
  sendSuccess(res, { user }, 'Account status updated successfully');
}

export async function listPendingDriversHandler(_req: Request, res: Response): Promise<void> {
  const drivers = await listPendingDrivers();
  sendSuccess(res, { items: drivers }, 'Pending drivers fetched successfully');
}

export async function verifyDriverHandler(req: Request, res: Response): Promise<void> {
  const driver = await verifyDriverAccount(
    req.user!.id,
    String(req.params.userId),
    req.body,
    extractContext(req),
  );
  sendSuccess(res, { user: driver }, 'Driver verification status updated');
}

export async function listAuditLogsHandler(req: Request, res: Response): Promise<void> {
  const result = await listAuditLogs(req.query as unknown as ListAuditLogsQuery);
  sendSuccess(res, result, 'Audit logs fetched successfully');
}
