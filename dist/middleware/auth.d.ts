import { NextFunction, Request, Response } from 'express';
import { AccountStatus, AdminLevel, AdminProfile, CustomerProfile, DriverProfile, UserRole } from '@prisma/client';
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
export declare function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void>;
export declare function authorizeRoles(...roles: UserRole[]): (req: Request, _res: Response, next: NextFunction) => void;
export declare function requireApprovedDriver(req: Request, _res: Response, next: NextFunction): void;
export declare function requireAdminLevel(...levels: AdminLevel[]): (req: Request, _res: Response, next: NextFunction) => void;
