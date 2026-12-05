"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCustomerProfileSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.updateCustomerProfileSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(150).optional(),
    phone: zod_1.z
        .string()
        .trim()
        .min(7)
        .max(20)
        .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format')
        .nullable()
        .optional(),
    accountType: zod_1.z.nativeEnum(client_1.CustomerAccountType).optional(),
    companyName: zod_1.z.string().trim().max(200).nullable().optional(),
    defaultPickupAddress: zod_1.z.string().trim().max(500).nullable().optional(),
    city: zod_1.z.string().trim().max(100).nullable().optional(),
    state: zod_1.z.string().trim().max(100).nullable().optional(),
    postalCode: zod_1.z.string().trim().max(30).nullable().optional(),
    country: zod_1.z.string().trim().max(100).nullable().optional(),
    taxId: zod_1.z.string().trim().max(64).nullable().optional(),
});
//# sourceMappingURL=customer.schema.js.map