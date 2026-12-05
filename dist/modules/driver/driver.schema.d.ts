import { z } from 'zod';
export declare const updateDriverProfileSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    licenseNumber: z.ZodOptional<z.ZodString>;
    licenseState: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    licenseExpiry: z.ZodOptional<z.ZodCoercedDate<unknown>>;
    vehicleType: z.ZodOptional<z.ZodEnum<{
        BIKE: 'BIKE';
        VAN: 'VAN';
        PICKUP: 'PICKUP';
        MINI_TRUCK: 'MINI_TRUCK';
        BOX_TRUCK: 'BOX_TRUCK';
        FLATBED: 'FLATBED';
        CONTAINER_TRUCK: 'CONTAINER_TRUCK';
    }>>;
    vehiclePlateNumber: z.ZodOptional<z.ZodString>;
    vehicleCapacityKg: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
}, z.core.$strip>;
export declare const updateDriverAvailabilitySchema: z.ZodObject<{
    isAvailable: z.ZodBoolean;
}, z.core.$strip>;
export type UpdateDriverProfileInput = z.infer<typeof updateDriverProfileSchema>;
