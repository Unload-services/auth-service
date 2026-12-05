"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDriverProfile = getDriverProfile;
exports.updateDriverProfile = updateDriverProfile;
exports.setDriverAvailability = setDriverAvailability;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../config/prisma");
const errors_1 = require("../../utils/errors");
const auth_service_1 = require("../auth/auth.service");
async function getDriverProfile(userId) {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: userId },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    if (!user || !user.driverProfile) {
        throw new errors_1.NotFoundError('Driver profile not found', 'DRIVER_PROFILE_NOT_FOUND');
    }
    return (0, auth_service_1.sanitizeUser)(user);
}
async function updateDriverProfile(userId, input) {
    const { phone, ...profileFields } = input;
    const requiresReverification = Boolean(input.licenseNumber ||
        input.licenseExpiry ||
        input.vehicleType ||
        input.vehiclePlateNumber);
    const updated = await prisma_1.prisma.user.update({
        where: { id: userId },
        data: {
            ...(phone !== undefined ? { phone } : {}),
            driverProfile: {
                update: {
                    ...profileFields,
                    ...(requiresReverification
                        ? {
                            verificationStatus: client_1.DriverVerificationStatus.UNDER_REVIEW,
                            isAvailable: false,
                            verifiedAt: null,
                            verifiedByAdminId: null,
                        }
                        : {}),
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
async function setDriverAvailability(userId, isAvailable) {
    const updated = await prisma_1.prisma.user.update({
        where: { id: userId },
        data: {
            driverProfile: {
                update: {
                    isAvailable,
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
//# sourceMappingURL=driver.service.js.map