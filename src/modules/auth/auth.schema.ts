import { CustomerAccountType, UserRole, VehicleType } from '@prisma/client';
import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

const phoneSchema = z
  .string()
  .trim()
  .min(7, 'Phone number is too short')
  .max(20, 'Phone number is too long')
  .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format');

const emailSchema = z.string().trim().toLowerCase().email('Invalid email address');

export const customerRegisterSchema = z.object({
  email: emailSchema,
  phone: phoneSchema.optional(),
  password: passwordSchema,
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  accountType: z.nativeEnum(CustomerAccountType).default(CustomerAccountType.INDIVIDUAL),
  companyName: z.string().trim().max(200).optional(),
  defaultPickupAddress: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(30).optional(),
  country: z.string().trim().max(100).optional(),
  taxId: z.string().trim().max(64).optional(),
});

export const driverRegisterSchema = z.object({
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  licenseNumber: z.string().trim().min(4, 'License number is required').max(64),
  licenseState: z.string().trim().max(100).optional(),
  licenseExpiry: z.coerce
    .date()
    .refine((date) => date > new Date(), 'Driver license must not be expired'),
  vehicleType: z.nativeEnum(VehicleType),
  vehiclePlateNumber: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'Vehicle plate number is required')
    .max(32),
  vehicleCapacityKg: z.coerce.number().int().positive().max(100000).optional(),
});

export const roleLoginSchema = z
  .object({
    identifier: z.string().trim().min(3).optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: z.string().min(1, 'Password is required'),
    deviceId: z.string().trim().max(128).optional(),
  })
  .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: 'Provide identifier, email, or phone to log in',
    path: ['identifier'],
  });

export const unifiedLoginSchema = z
  .object({
    role: z.nativeEnum(UserRole),
    identifier: z.string().trim().min(3).optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: z.string().min(1, 'Password is required'),
    deviceId: z.string().trim().max(128).optional(),
  })
  .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: 'Provide identifier, email, or phone to log in',
    path: ['identifier'],
  });

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
  role: z.nativeEnum(UserRole),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, 'Reset token is required'),
  newPassword: passwordSchema,
});

export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type DriverRegisterInput = z.infer<typeof driverRegisterSchema>;
export type RoleLoginInput = z.infer<typeof roleLoginSchema>;
export type UnifiedLoginInput = z.infer<typeof unifiedLoginSchema>;
