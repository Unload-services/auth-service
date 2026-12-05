"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listAuditLogsQuerySchema = exports.verifyDriverSchema = exports.updateAccountStatusSchema = exports.userIdParamSchema = exports.listUsersQuerySchema = exports.createAdminSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const passwordSchema = zod_1.z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number');
exports.createAdminSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email(),
    phone: zod_1.z
        .string()
        .trim()
        .min(7)
        .max(20)
        .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
        .optional(),
    password: passwordSchema,
    fullName: zod_1.z.string().trim().min(2).max(150),
    department: zod_1.z.string().trim().max(100).optional(),
    adminLevel: zod_1.z.nativeEnum(client_1.AdminLevel).default(client_1.AdminLevel.SUPPORT_ADMIN),
    permissions: zod_1.z.array(zod_1.z.string().trim().min(1)).default([]),
});
exports.listUsersQuerySchema = zod_1.z.object({
    role: zod_1.z.nativeEnum(client_1.UserRole).optional(),
    status: zod_1.z.nativeEnum(client_1.AccountStatus).optional(),
    search: zod_1.z.string().trim().max(120).optional(),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
exports.userIdParamSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid('Invalid user ID'),
});
exports.updateAccountStatusSchema = zod_1.z.object({
    status: zod_1.z.nativeEnum(client_1.AccountStatus),
    reason: zod_1.z.string().trim().max(500).optional(),
});
exports.verifyDriverSchema = zod_1.z
    .object({
    verificationStatus: zod_1.z.enum([
        client_1.DriverVerificationStatus.APPROVED,
        client_1.DriverVerificationStatus.REJECTED,
        client_1.DriverVerificationStatus.UNDER_REVIEW,
    ]),
    rejectionReason: zod_1.z.string().trim().max(500).optional(),
})
    .refine((data) => data.verificationStatus !== client_1.DriverVerificationStatus.REJECTED ||
    Boolean(data.rejectionReason && data.rejectionReason.length >= 3), {
    message: 'Rejection reason is required when rejecting a driver',
    path: ['rejectionReason'],
});
exports.listAuditLogsQuerySchema = zod_1.z.object({
    userId: zod_1.z.string().uuid().optional(),
    role: zod_1.z.nativeEnum(client_1.UserRole).optional(),
    event: zod_1.z.nativeEnum(client_1.AuthEventType).optional(),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(25),
});
//# sourceMappingURL=admin.schema.js.map