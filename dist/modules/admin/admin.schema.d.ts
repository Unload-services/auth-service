import { z } from 'zod';
export declare const createAdminSchema: z.ZodObject<{
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    fullName: z.ZodString;
    department: z.ZodOptional<z.ZodString>;
    adminLevel: z.ZodDefault<z.ZodEnum<{
        SUPER_ADMIN: 'SUPER_ADMIN';
        OPERATIONS_ADMIN: 'OPERATIONS_ADMIN';
        FLEET_MANAGER: 'FLEET_MANAGER';
        SUPPORT_ADMIN: 'SUPPORT_ADMIN';
    }>>;
    permissions: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const listUsersQuerySchema: z.ZodObject<{
    role: z.ZodOptional<z.ZodEnum<{
        CUSTOMER: 'CUSTOMER';
        DRIVER: 'DRIVER';
        ADMIN: 'ADMIN';
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        ACTIVE: 'ACTIVE';
        PENDING_VERIFICATION: 'PENDING_VERIFICATION';
        SUSPENDED: 'SUSPENDED';
        DEACTIVATED: 'DEACTIVATED';
    }>>;
    search: z.ZodOptional<z.ZodString>;
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const userIdParamSchema: z.ZodObject<{
    userId: z.ZodString;
}, z.core.$strip>;
export declare const updateAccountStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        ACTIVE: 'ACTIVE';
        PENDING_VERIFICATION: 'PENDING_VERIFICATION';
        SUSPENDED: 'SUSPENDED';
        DEACTIVATED: 'DEACTIVATED';
    }>;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const verifyDriverSchema: z.ZodObject<{
    verificationStatus: z.ZodEnum<{
        APPROVED: "APPROVED";
        REJECTED: "REJECTED";
        UNDER_REVIEW: "UNDER_REVIEW";
    }>;
    rejectionReason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const listAuditLogsQuerySchema: z.ZodObject<{
    userId: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodEnum<{
        CUSTOMER: 'CUSTOMER';
        DRIVER: 'DRIVER';
        ADMIN: 'ADMIN';
    }>>;
    event: z.ZodOptional<z.ZodEnum<{
        REGISTER: 'REGISTER';
        LOGIN_SUCCESS: 'LOGIN_SUCCESS';
        LOGIN_FAILED: 'LOGIN_FAILED';
        TOKEN_REFRESH: 'TOKEN_REFRESH';
        TOKEN_REUSE_DETECTED: 'TOKEN_REUSE_DETECTED';
        LOGOUT: 'LOGOUT';
        LOGOUT_ALL: 'LOGOUT_ALL';
        PASSWORD_CHANGED: 'PASSWORD_CHANGED';
        PASSWORD_RESET_REQUESTED: 'PASSWORD_RESET_REQUESTED';
        PASSWORD_RESET_COMPLETED: 'PASSWORD_RESET_COMPLETED';
        ACCOUNT_LOCKED: 'ACCOUNT_LOCKED';
        DRIVER_VERIFICATION_UPDATED: 'DRIVER_VERIFICATION_UPDATED';
        ADMIN_INVITED: 'ADMIN_INVITED';
        ACCOUNT_STATUS_UPDATED: 'ACCOUNT_STATUS_UPDATED';
    }>>;
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateAccountStatusInput = z.infer<typeof updateAccountStatusSchema>;
export type VerifyDriverInput = z.infer<typeof verifyDriverSchema>;
export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;
