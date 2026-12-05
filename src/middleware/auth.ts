import { NextFunction, Request, Response } from 'express';
import {
  AccountStatus,
  AdminLevel,
  AdminProfile,
  CustomerProfile,
  DriverProfile,
  DriverVerificationStatus,
  UserRole,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';

export interface AuthenticatedUser {
  id: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: AccountStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  customerProfile: CustomerProfile | null;
  driverProfile: DriverProfile | null;
  adminProfile: AdminProfile | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or malformed Authorization header', 'MISSING_TOKEN');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedError('Missing access token', 'MISSING_TOKEN');
    }

    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        customerProfile: true,
        driverProfile: true,
        adminProfile: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('Account no longer exists', 'ACCOUNT_NOT_FOUND');
    }

    if (user.status === AccountStatus.SUSPENDED || user.status === AccountStatus.DEACTIVATED) {
      throw new ForbiddenError(`Account is ${user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeRoles(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Access restricted to ${roles.join(', ')} accounts`,
          'INSUFFICIENT_ROLE',
        ),
      );
    }

    next();
  };
}

export function requireApprovedDriver(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
  }

  if (req.user.role !== UserRole.DRIVER || !req.user.driverProfile) {
    return next(new ForbiddenError('Driver account required', 'DRIVER_REQUIRED'));
  }

  if (req.user.driverProfile.verificationStatus !== DriverVerificationStatus.APPROVED) {
    return next(
      new ForbiddenError(
        `Driver verification status is ${req.user.driverProfile.verificationStatus}. Approval required.`,
        'DRIVER_NOT_APPROVED',
      ),
    );
  }

  next();
}

export function requireAdminLevel(...levels: AdminLevel[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
    }

    if (req.user.role !== UserRole.ADMIN || !req.user.adminProfile) {
      return next(new ForbiddenError('Admin account required', 'ADMIN_REQUIRED'));
    }

    if (!levels.includes(req.user.adminProfile.adminLevel)) {
      return next(
        new ForbiddenError(
          `Requires admin level: ${levels.join(', ')}`,
          'INSUFFICIENT_ADMIN_LEVEL',
        ),
      );
    }

    next();
  };
}
