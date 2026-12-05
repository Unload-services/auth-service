"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDriverAvailabilitySchema = exports.updateDriverProfileSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.updateDriverProfileSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(150).optional(),
    phone: zod_1.z
        .string()
        .trim()
        .min(7)
        .max(20)
        .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
        .optional(),
    licenseNumber: zod_1.z.string().trim().min(4).max(64).optional(),
    licenseState: zod_1.z.string().trim().max(100).nullable().optional(),
    licenseExpiry: zod_1.z.coerce
        .date()
        .refine((date) => date > new Date(), 'Driver license must not be expired')
        .optional(),
    vehicleType: zod_1.z.nativeEnum(client_1.VehicleType).optional(),
    vehiclePlateNumber: zod_1.z.string().trim().toUpperCase().min(3).max(32).optional(),
    vehicleCapacityKg: zod_1.z.coerce.number().int().positive().max(100000).nullable().optional(),
});
exports.updateDriverAvailabilitySchema = zod_1.z.object({
    isAvailable: zod_1.z.boolean(),
});
//# sourceMappingURL=driver.schema.js.map