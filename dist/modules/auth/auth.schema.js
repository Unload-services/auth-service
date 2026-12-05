"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.changePasswordSchema = exports.logoutSchema = exports.refreshTokenSchema = exports.unifiedLoginSchema = exports.roleLoginSchema = exports.driverRegisterSchema = exports.customerRegisterSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const passwordSchema = zod_1.z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number');
const phoneSchema = zod_1.z
    .string()
    .trim()
    .min(7, 'Phone number is too short')
    .max(20, 'Phone number is too long')
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format');
const emailSchema = zod_1.z.string().trim().toLowerCase().email('Invalid email address');
exports.customerRegisterSchema = zod_1.z.object({
    email: emailSchema,
    phone: phoneSchema.optional(),
    password: passwordSchema,
    fullName: zod_1.z.string().trim().min(2, 'Full name is required').max(150),
    accountType: zod_1.z.nativeEnum(client_1.CustomerAccountType).default(client_1.CustomerAccountType.INDIVIDUAL),
    companyName: zod_1.z.string().trim().max(200).optional(),
    defaultPickupAddress: zod_1.z.string().trim().max(500).optional(),
    city: zod_1.z.string().trim().max(100).optional(),
    state: zod_1.z.string().trim().max(100).optional(),
    postalCode: zod_1.z.string().trim().max(30).optional(),
    country: zod_1.z.string().trim().max(100).optional(),
    taxId: zod_1.z.string().trim().max(64).optional(),
});
exports.driverRegisterSchema = zod_1.z.object({
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    fullName: zod_1.z.string().trim().min(2, 'Full name is required').max(150),
    licenseNumber: zod_1.z.string().trim().min(4, 'License number is required').max(64),
    licenseState: zod_1.z.string().trim().max(100).optional(),
    licenseExpiry: zod_1.z.coerce
        .date()
        .refine((date) => date > new Date(), 'Driver license must not be expired'),
    vehicleType: zod_1.z.nativeEnum(client_1.VehicleType),
    vehiclePlateNumber: zod_1.z
        .string()
        .trim()
        .toUpperCase()
        .min(3, 'Vehicle plate number is required')
        .max(32),
    vehicleCapacityKg: zod_1.z.coerce.number().int().positive().max(100000).optional(),
});
exports.roleLoginSchema = zod_1.z
    .object({
    identifier: zod_1.z.string().trim().min(3).optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: zod_1.z.string().min(1, 'Password is required'),
    deviceId: zod_1.z.string().trim().max(128).optional(),
})
    .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: 'Provide identifier, email, or phone to log in',
    path: ['identifier'],
});
exports.unifiedLoginSchema = zod_1.z
    .object({
    role: zod_1.z.nativeEnum(client_1.UserRole),
    identifier: zod_1.z.string().trim().min(3).optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: zod_1.z.string().min(1, 'Password is required'),
    deviceId: zod_1.z.string().trim().max(128).optional(),
})
    .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: 'Provide identifier, email, or phone to log in',
    path: ['identifier'],
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
exports.logoutSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: emailSchema,
    role: zod_1.z.nativeEnum(client_1.UserRole),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(16, 'Reset token is required'),
    newPassword: passwordSchema,
});
//# sourceMappingURL=auth.schema.js.map