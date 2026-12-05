import { z } from 'zod';
export declare const customerRegisterSchema: z.ZodObject<{
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    fullName: z.ZodString;
    accountType: z.ZodDefault<z.ZodEnum<{
        INDIVIDUAL: 'INDIVIDUAL';
        BUSINESS: 'BUSINESS';
    }>>;
    companyName: z.ZodOptional<z.ZodString>;
    defaultPickupAddress: z.ZodOptional<z.ZodString>;
    city: z.ZodOptional<z.ZodString>;
    state: z.ZodOptional<z.ZodString>;
    postalCode: z.ZodOptional<z.ZodString>;
    country: z.ZodOptional<z.ZodString>;
    taxId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const driverRegisterSchema: z.ZodObject<{
    email: z.ZodString;
    phone: z.ZodString;
    password: z.ZodString;
    fullName: z.ZodString;
    licenseNumber: z.ZodString;
    licenseState: z.ZodOptional<z.ZodString>;
    licenseExpiry: z.ZodCoercedDate<unknown>;
    vehicleType: z.ZodEnum<{
        BIKE: 'BIKE';
        VAN: 'VAN';
        PICKUP: 'PICKUP';
        MINI_TRUCK: 'MINI_TRUCK';
        BOX_TRUCK: 'BOX_TRUCK';
        FLATBED: 'FLATBED';
        CONTAINER_TRUCK: 'CONTAINER_TRUCK';
    }>;
    vehiclePlateNumber: z.ZodString;
    vehicleCapacityKg: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const roleLoginSchema: z.ZodObject<{
    identifier: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    deviceId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const unifiedLoginSchema: z.ZodObject<{
    role: z.ZodEnum<{
        CUSTOMER: 'CUSTOMER';
        DRIVER: 'DRIVER';
        ADMIN: 'ADMIN';
    }>;
    identifier: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    deviceId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const refreshTokenSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
export declare const logoutSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
    role: z.ZodEnum<{
        CUSTOMER: 'CUSTOMER';
        DRIVER: 'DRIVER';
        ADMIN: 'ADMIN';
    }>;
}, z.core.$strip>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type DriverRegisterInput = z.infer<typeof driverRegisterSchema>;
export type RoleLoginInput = z.infer<typeof roleLoginSchema>;
export type UnifiedLoginInput = z.infer<typeof unifiedLoginSchema>;
