import { AdminLevel, Prisma } from '@prisma/client';
import { RequestContext } from '../auth/auth.service';
import { CreateAdminInput, ListAuditLogsQuery, ListUsersQuery, UpdateAccountStatusInput, VerifyDriverInput } from './admin.schema';
export declare function createAdminAccount(actorAdminId: string, input: CreateAdminInput, context: RequestContext): Promise<{
    id: string;
    email: string;
    phone: string | null;
    role: import(".prisma/client").$Enums.UserRole;
    status: import(".prisma/client").$Enums.AccountStatus;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    customerProfile: import(".prisma/client").CustomerProfile | null;
    driverProfile: import(".prisma/client").DriverProfile | null;
    adminProfile: import(".prisma/client").AdminProfile | null;
}>;
export declare function listUsers(query: ListUsersQuery): Promise<{
    items: {
        id: string;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        status: import(".prisma/client").$Enums.AccountStatus;
        isEmailVerified: boolean;
        isPhoneVerified: boolean;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        customerProfile: import(".prisma/client").CustomerProfile | null;
        driverProfile: import(".prisma/client").DriverProfile | null;
        adminProfile: import(".prisma/client").AdminProfile | null;
    }[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
export declare function updateUserAccountStatus(actorAdminId: string, actorAdminLevel: AdminLevel, targetUserId: string, input: UpdateAccountStatusInput, context: RequestContext): Promise<{
    id: string;
    email: string;
    phone: string | null;
    role: import(".prisma/client").$Enums.UserRole;
    status: import(".prisma/client").$Enums.AccountStatus;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    customerProfile: import(".prisma/client").CustomerProfile | null;
    driverProfile: import(".prisma/client").DriverProfile | null;
    adminProfile: import(".prisma/client").AdminProfile | null;
}>;
export declare function listPendingDrivers(): Promise<{
    id: string;
    email: string;
    phone: string | null;
    role: import(".prisma/client").$Enums.UserRole;
    status: import(".prisma/client").$Enums.AccountStatus;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    customerProfile: import(".prisma/client").CustomerProfile | null;
    driverProfile: import(".prisma/client").DriverProfile | null;
    adminProfile: import(".prisma/client").AdminProfile | null;
}[]>;
export declare function verifyDriverAccount(actorAdminId: string, targetUserId: string, input: VerifyDriverInput, context: RequestContext): Promise<{
    id: string;
    email: string;
    phone: string | null;
    role: import(".prisma/client").$Enums.UserRole;
    status: import(".prisma/client").$Enums.AccountStatus;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    customerProfile: import(".prisma/client").CustomerProfile | null;
    driverProfile: import(".prisma/client").DriverProfile | null;
    adminProfile: import(".prisma/client").AdminProfile | null;
}>;
export declare function listAuditLogs(query: ListAuditLogsQuery): Promise<{
    items: {
        id: string;
        userId: string | null;
        role: import(".prisma/client").$Enums.UserRole | null;
        event: import(".prisma/client").$Enums.AuthEventType;
        ipAddress: string | null;
        userAgent: string | null;
        metadata: Prisma.JsonValue | null;
        createdAt: Date;
    }[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
