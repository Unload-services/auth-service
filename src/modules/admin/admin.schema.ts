import {
  AccountStatus,
  AdminLevel,
  AuthEventType,
  DriverVerificationStatus,
  UserRole,
} from '@prisma/client';
import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const createAdminSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
    .optional(),
  password: passwordSchema,
  fullName: z.string().trim().min(2).max(150),
  department: z.string().trim().max(100).optional(),
  adminLevel: z.nativeEnum(AdminLevel).default(AdminLevel.SUPPORT_ADMIN),
  permissions: z.array(z.string().trim().min(1)).default([]),
});

export const listUsersQuerySchema = z.object({
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(AccountStatus).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const userIdParamSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

export const updateAccountStatusSchema = z.object({
  status: z.nativeEnum(AccountStatus),
  reason: z.string().trim().max(500).optional(),
});

export const verifyDriverSchema = z
  .object({
    verificationStatus: z.enum([
      DriverVerificationStatus.APPROVED,
      DriverVerificationStatus.REJECTED,
      DriverVerificationStatus.UNDER_REVIEW,
    ]),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) =>
      data.verificationStatus !== DriverVerificationStatus.REJECTED ||
      Boolean(data.rejectionReason && data.rejectionReason.length >= 3),
    {
      message: 'Rejection reason is required when rejecting a driver',
      path: ['rejectionReason'],
    },
  );

export const listAuditLogsQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  role: z.nativeEnum(UserRole).optional(),
  event: z.nativeEnum(AuthEventType).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateAccountStatusInput = z.infer<typeof updateAccountStatusSchema>;
export type VerifyDriverInput = z.infer<typeof verifyDriverSchema>;
export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;
