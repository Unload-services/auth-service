"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomerProfile = getCustomerProfile;
exports.updateCustomerProfile = updateCustomerProfile;
const prisma_1 = require("../../config/prisma");
const errors_1 = require("../../utils/errors");
const auth_service_1 = require("../auth/auth.service");
async function getCustomerProfile(userId) {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: userId },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    if (!user || !user.customerProfile) {
        throw new errors_1.NotFoundError('Customer profile not found', 'CUSTOMER_PROFILE_NOT_FOUND');
    }
    return (0, auth_service_1.sanitizeUser)(user);
}
async function updateCustomerProfile(userId, input) {
    const { phone, ...profileFields } = input;
    const updated = await prisma_1.prisma.user.update({
        where: { id: userId },
        data: {
            ...(phone !== undefined ? { phone } : {}),
            customerProfile: {
                update: {
                    ...profileFields,
                },
            },
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    return (0, auth_service_1.sanitizeUser)(updated);
}
//# sourceMappingURL=customer.service.js.map