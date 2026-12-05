"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.authorizeRoles = authorizeRoles;
exports.requireApprovedDriver = requireApprovedDriver;
exports.requireAdminLevel = requireAdminLevel;
const client_1 = require("@prisma/client");
const prisma_1 = require("../config/prisma");
const errors_1 = require("../utils/errors");
const jwt_1 = require("../utils/jwt");
async function authenticate(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new errors_1.UnauthorizedError('Missing or malformed Authorization header', 'MISSING_TOKEN');
        }
        const token = authHeader.slice('Bearer '.length).trim();
        if (!token) {
            throw new errors_1.UnauthorizedError('Missing access token', 'MISSING_TOKEN');
        }
        const payload = (0, jwt_1.verifyAccessToken)(token);
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                email: true,
                phone: true,
                role: true,
                status: true,
                isEmailVerified: true,
                isPhoneVerified: true,
                lastLoginAt: true,
                createdAt: true,
                updatedAt: true,
                customerProfile: true,
                driverProfile: true,
                adminProfile: true,
            },
        });
        if (!user) {
            throw new errors_1.UnauthorizedError('Account no longer exists', 'ACCOUNT_NOT_FOUND');
        }
        if (user.status === client_1.AccountStatus.SUSPENDED || user.status === client_1.AccountStatus.DEACTIVATED) {
            throw new errors_1.ForbiddenError(`Account is ${user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
        }
        req.user = user;
        next();
    }
    catch (error) {
        next(error);
    }
}
function authorizeRoles(...roles) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(new errors_1.UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
        }
        if (!roles.includes(req.user.role)) {
            return next(new errors_1.ForbiddenError(`Access restricted to ${roles.join(', ')} accounts`, 'INSUFFICIENT_ROLE'));
        }
        next();
    };
}
function requireApprovedDriver(req, _res, next) {
    if (!req.user) {
        return next(new errors_1.UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
    }
    if (req.user.role !== client_1.UserRole.DRIVER || !req.user.driverProfile) {
        return next(new errors_1.ForbiddenError('Driver account required', 'DRIVER_REQUIRED'));
    }
    if (req.user.driverProfile.verificationStatus !== client_1.DriverVerificationStatus.APPROVED) {
        return next(new errors_1.ForbiddenError(`Driver verification status is ${req.user.driverProfile.verificationStatus}. Approval required.`, 'DRIVER_NOT_APPROVED'));
    }
    next();
}
function requireAdminLevel(...levels) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(new errors_1.UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
        }
        if (req.user.role !== client_1.UserRole.ADMIN || !req.user.adminProfile) {
            return next(new errors_1.ForbiddenError('Admin account required', 'ADMIN_REQUIRED'));
        }
        if (!levels.includes(req.user.adminProfile.adminLevel)) {
            return next(new errors_1.ForbiddenError(`Requires admin level: ${levels.join(', ')}`, 'INSUFFICIENT_ADMIN_LEVEL'));
        }
        next();
    };
}
//# sourceMappingURL=auth.js.map