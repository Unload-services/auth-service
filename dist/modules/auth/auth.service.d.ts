import { AdminProfile, CustomerProfile, DriverProfile, User, UserRole } from '@prisma/client';
import { CustomerRegisterInput, DriverRegisterInput, RoleLoginInput } from './auth.schema';
export interface RequestContext {
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceId?: string | null;
}
type UserWithProfiles = User & {
    customerProfile: CustomerProfile | null;
    driverProfile: DriverProfile | null;
    adminProfile: AdminProfile | null;
};
export declare function sanitizeUser(user: UserWithProfiles): {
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
    customerProfile: CustomerProfile | null;
    driverProfile: DriverProfile | null;
    adminProfile: AdminProfile | null;
};
export declare function registerCustomer(input: CustomerRegisterInput, context: RequestContext): Promise<{
    user: {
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
        customerProfile: CustomerProfile | null;
        driverProfile: DriverProfile | null;
        adminProfile: AdminProfile | null;
    };
    tokens: {
        accessToken: string;
        refreshToken: string;
        tokenType: 'Bearer';
        expiresIn: string;
    };
}>;
export declare function registerDriver(input: DriverRegisterInput, context: RequestContext): Promise<{
    user: {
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
        customerProfile: CustomerProfile | null;
        driverProfile: DriverProfile | null;
        adminProfile: AdminProfile | null;
    };
    tokens: {
        accessToken: string;
        refreshToken: string;
        tokenType: 'Bearer';
        expiresIn: string;
    };
}>;
export declare function loginByRole(role: UserRole, input: RoleLoginInput, context: RequestContext): Promise<{
    user: {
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
        customerProfile: CustomerProfile | null;
        driverProfile: DriverProfile | null;
        adminProfile: AdminProfile | null;
    };
    tokens: {
        accessToken: string;
        refreshToken: string;
        tokenType: 'Bearer';
        expiresIn: string;
    };
}>;
export declare function refreshSession(rawRefreshToken: string, context: RequestContext): Promise<{
    user: {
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
        customerProfile: CustomerProfile | null;
        driverProfile: DriverProfile | null;
        adminProfile: AdminProfile | null;
    };
    tokens: {
        accessToken: string;
        refreshToken: string;
        tokenType: 'Bearer';
        expiresIn: string;
    };
}>;
export declare function logout(userId: string, role: UserRole, rawRefreshToken: string, context: RequestContext): Promise<void>;
export declare function logoutAll(userId: string, role: UserRole, context: RequestContext): Promise<void>;
export declare function changePassword(userId: string, currentPassword: string, newPassword: string, context: RequestContext): Promise<void>;
export declare function requestPasswordReset(email: string, role: UserRole, context: RequestContext): Promise<{
    sent: boolean;
    resetToken?: string | undefined;
}>;
export declare function resetPassword(rawToken: string, newPassword: string, context: RequestContext): Promise<void>;
export {};
