import { CustomerAccountType } from '@prisma/client';
import { z } from 'zod';

export const updateCustomerProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
    .nullable()
    .optional(),
  accountType: z.nativeEnum(CustomerAccountType).optional(),
  companyName: z.string().trim().max(200).nullable().optional(),
  defaultPickupAddress: z.string().trim().max(500).nullable().optional(),
  city: z.string().trim().max(100).nullable().optional(),
  state: z.string().trim().max(100).nullable().optional(),
  postalCode: z.string().trim().max(30).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  taxId: z.string().trim().max(64).nullable().optional(),
});

export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileSchema>;
