import { VehicleType } from '@prisma/client';
import { z } from 'zod';

export const updateDriverProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
    .optional(),
  licenseNumber: z.string().trim().min(4).max(64).optional(),
  licenseState: z.string().trim().max(100).nullable().optional(),
  licenseExpiry: z.coerce
    .date()
    .refine((date) => date > new Date(), 'Driver license must not be expired')
    .optional(),
  vehicleType: z.nativeEnum(VehicleType).optional(),
  vehiclePlateNumber: z.string().trim().toUpperCase().min(3).max(32).optional(),
  vehicleCapacityKg: z.coerce.number().int().positive().max(100000).nullable().optional(),
});

export const updateDriverAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export type UpdateDriverProfileInput = z.infer<typeof updateDriverProfileSchema>;
