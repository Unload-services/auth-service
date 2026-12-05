import { z } from 'zod';
export declare const updateCustomerProfileSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    accountType: z.ZodOptional<z.ZodEnum<{
        INDIVIDUAL: 'INDIVIDUAL';
        BUSINESS: 'BUSINESS';
    }>>;
    companyName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultPickupAddress: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    city: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    state: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    postalCode: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    country: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    taxId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileSchema>;
