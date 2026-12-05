"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeUser = sanitizeUser;
exports.registerCustomer = registerCustomer;
exports.registerDriver = registerDriver;
exports.loginByRole = loginByRole;
exports.refreshSession = refreshSession;
exports.logout = logout;
exports.logoutAll = logoutAll;
exports.changePassword = changePassword;
exports.requestPasswordReset = requestPasswordReset;
exports.resetPassword = resetPassword;
const crypto_1 = __importDefault(require("crypto"));
const client_1 = require("@prisma/client");
const env_1 = require("../../config/env");
const prisma_1 = require("../../config/prisma");
const audit_1 = require("../../utils/audit");
const errors_1 = require("../../utils/errors");
const jwt_1 = require("../../utils/jwt");
const password_1 = require("../../utils/password");
function sanitizeUser(user) {
    const { passwordHash: _passwordHash, failedLoginAttempts: _failedAttempts, lockedUntil: _lockedUntil, ...safeUser } = user;
    return safeUser;
}
function buildAccessTokenForUser(user) {
    return (0, jwt_1.signAccessToken)({
        sub: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        adminLevel: user.adminProfile?.adminLevel,
        driverVerificationStatus: user.driverProfile?.verificationStatus,
    });
}
async function issueSessionTokens(user, context, existingFamilyId) {
    const tokenId = crypto_1.default.randomUUID();
    const familyId = existingFamilyId ?? crypto_1.default.randomUUID();
    const refreshExpiresMs = (0, jwt_1.parseDurationToMs)(env_1.env.JWT_REFRESH_EXPIRES_IN);
    const expiresAt = new Date(Date.now() + refreshExpiresMs);
    const accessToken = buildAccessTokenForUser(user);
    const refreshToken = (0, jwt_1.signRefreshToken)({
        sub: user.id,
        role: user.role,
        jti: tokenId,
        familyId,
    });
    await prisma_1.prisma.refreshToken.create({
        data: {
            id: tokenId,
            userId: user.id,
            tokenHash: (0, jwt_1.hashToken)(refreshToken),
            familyId,
            ipAddress: context.ipAddress ?? null,
            userAgent: context.userAgent ?? null,
            deviceId: context.deviceId ?? null,
            expiresAt,
        },
    });
    return {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: env_1.env.JWT_ACCESS_EXPIRES_IN,
    };
}
async function registerCustomer(input, context) {
    const existing = await prisma_1.prisma.user.findFirst({
        where: {
            role: client_1.UserRole.CUSTOMER,
            OR: [{ email: input.email }, ...(input.phone ? [{ phone: input.phone }] : [])],
        },
    });
    if (existing) {
        throw new errors_1.ConflictError('A customer account with this email or phone already exists', 'CUSTOMER_ALREADY_EXISTS');
    }
    const passwordHash = await (0, password_1.hashPassword)(input.password);
    const user = await prisma_1.prisma.user.create({
        data: {
            email: input.email,
            phone: input.phone ?? null,
            passwordHash,
            role: client_1.UserRole.CUSTOMER,
            status: client_1.AccountStatus.ACTIVE,
            customerProfile: {
                create: {
                    fullName: input.fullName,
                    accountType: input.accountType,
                    companyName: input.companyName ?? null,
                    defaultPickupAddress: input.defaultPickupAddress ?? null,
                    city: input.city ?? null,
                    state: input.state ?? null,
                    postalCode: input.postalCode ?? null,
                    country: input.country ?? null,
                    taxId: input.taxId ?? null,
                },
            },
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    const tokens = await issueSessionTokens(user, context);
    await (0, audit_1.recordAuditLog)({
        userId: user.id,
        role: client_1.UserRole.CUSTOMER,
        event: client_1.AuthEventType.REGISTER,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
    return {
        user: sanitizeUser(user),
        tokens,
    };
}
async function registerDriver(input, context) {
    const existingUser = await prisma_1.prisma.user.findFirst({
        where: {
            role: client_1.UserRole.DRIVER,
            OR: [{ email: input.email }, { phone: input.phone }],
        },
    });
    if (existingUser) {
        throw new errors_1.ConflictError('A driver account with this email or phone already exists', 'DRIVER_ALREADY_EXISTS');
    }
    const existingDriverDetails = await prisma_1.prisma.driverProfile.findFirst({
        where: {
            OR: [
                { licenseNumber: input.licenseNumber },
                { vehiclePlateNumber: input.vehiclePlateNumber },
            ],
        },
    });
    if (existingDriverDetails) {
        throw new errors_1.ConflictError('License number or vehicle plate number is already registered', 'DRIVER_VEHICLE_CONFLICT');
    }
    const passwordHash = await (0, password_1.hashPassword)(input.password);
    const user = await prisma_1.prisma.user.create({
        data: {
            email: input.email,
            phone: input.phone,
            passwordHash,
            role: client_1.UserRole.DRIVER,
            status: client_1.AccountStatus.ACTIVE,
            driverProfile: {
                create: {
                    fullName: input.fullName,
                    licenseNumber: input.licenseNumber,
                    licenseState: input.licenseState ?? null,
                    licenseExpiry: input.licenseExpiry,
                    vehicleType: input.vehicleType,
                    vehiclePlateNumber: input.vehiclePlateNumber,
                    vehicleCapacityKg: input.vehicleCapacityKg ?? null,
                },
            },
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    const tokens = await issueSessionTokens(user, context);
    await (0, audit_1.recordAuditLog)({
        userId: user.id,
        role: client_1.UserRole.DRIVER,
        event: client_1.AuthEventType.REGISTER,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        metadata: {
            vehicleType: input.vehicleType,
            vehiclePlateNumber: input.vehiclePlateNumber,
        },
    });
    return {
        user: sanitizeUser(user),
        tokens,
    };
}
async function loginByRole(role, input, context) {
    const rawIdentifier = (input.identifier ?? input.email ?? input.phone ?? '').trim();
    const normalizedEmail = rawIdentifier.includes('@') ? rawIdentifier.toLowerCase() : undefined;
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            role,
            ...(normalizedEmail
                ? { email: normalizedEmail }
                : input.email
                    ? { email: input.email.toLowerCase() }
                    : { phone: rawIdentifier }),
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    if (!user) {
        await (0, audit_1.recordAuditLog)({
            role,
            event: client_1.AuthEventType.LOGIN_FAILED,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
            metadata: { reason: 'USER_NOT_FOUND', identifier: rawIdentifier },
        });
        throw new errors_1.UnauthorizedError('Invalid credentials', 'INVALID_CREDENTIALS');
    }
    if (user.status === client_1.AccountStatus.SUSPENDED || user.status === client_1.AccountStatus.DEACTIVATED) {
        await (0, audit_1.recordAuditLog)({
            userId: user.id,
            role,
            event: client_1.AuthEventType.LOGIN_FAILED,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
            metadata: { reason: `ACCOUNT_${user.status}` },
        });
        throw new errors_1.ForbiddenError(`Account is ${user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw new errors_1.TooManyRequestsError(`Account temporarily locked due to failed login attempts. Try again after ${user.lockedUntil.toISOString()}`, 'ACCOUNT_LOCKED');
    }
    const isPasswordValid = await (0, password_1.verifyPassword)(input.password, user.passwordHash);
    if (!isPasswordValid) {
        const nextAttempts = user.failedLoginAttempts + 1;
        const shouldLock = nextAttempts >= env_1.env.MAX_FAILED_LOGIN_ATTEMPTS;
        const lockedUntil = shouldLock
            ? new Date(Date.now() + env_1.env.ACCOUNT_LOCK_MINUTES * 60 * 1000)
            : null;
        await prisma_1.prisma.user.update({
            where: { id: user.id },
            data: {
                failedLoginAttempts: shouldLock ? 0 : nextAttempts,
                lockedUntil,
            },
        });
        await (0, audit_1.recordAuditLog)({
            userId: user.id,
            role,
            event: shouldLock ? client_1.AuthEventType.ACCOUNT_LOCKED : client_1.AuthEventType.LOGIN_FAILED,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
            metadata: { failedAttempts: nextAttempts },
        });
        throw new errors_1.UnauthorizedError('Invalid credentials', 'INVALID_CREDENTIALS');
    }
    const updatedUser = await prisma_1.prisma.user.update({
        where: { id: user.id },
        data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    const tokens = await issueSessionTokens(updatedUser, {
        ...context,
        deviceId: input.deviceId ?? context.deviceId,
    });
    await (0, audit_1.recordAuditLog)({
        userId: updatedUser.id,
        role,
        event: client_1.AuthEventType.LOGIN_SUCCESS,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
    return {
        user: sanitizeUser(updatedUser),
        tokens,
    };
}
async function refreshSession(rawRefreshToken, context) {
    const payload = (0, jwt_1.verifyRefreshToken)(rawRefreshToken);
    const tokenHash = (0, jwt_1.hashToken)(rawRefreshToken);
    const storedToken = await prisma_1.prisma.refreshToken.findUnique({
        where: { tokenHash },
        include: {
            user: {
                include: {
                    customerProfile: true,
                    driverProfile: true,
                    adminProfile: true,
                },
            },
        },
    });
    if (!storedToken) {
        throw new errors_1.UnauthorizedError('Refresh token not recognized', 'INVALID_REFRESH_TOKEN');
    }
    // Detect token reuse and revoke entire token family
    if (storedToken.revokedAt !== null) {
        await prisma_1.prisma.refreshToken.updateMany({
            where: { familyId: storedToken.familyId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
        await (0, audit_1.recordAuditLog)({
            userId: storedToken.userId,
            role: storedToken.user.role,
            event: client_1.AuthEventType.TOKEN_REUSE_DETECTED,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
            metadata: { familyId: storedToken.familyId },
        });
        throw new errors_1.UnauthorizedError('Refresh token reuse detected. Session family revoked.', 'TOKEN_REUSE_DETECTED');
    }
    if (storedToken.expiresAt <= new Date()) {
        throw new errors_1.UnauthorizedError('Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
    }
    if (storedToken.user.status === client_1.AccountStatus.SUSPENDED ||
        storedToken.user.status === client_1.AccountStatus.DEACTIVATED) {
        throw new errors_1.ForbiddenError(`Account is ${storedToken.user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
    }
    if (storedToken.userId !== payload.sub) {
        throw new errors_1.UnauthorizedError('Refresh token subject mismatch', 'INVALID_REFRESH_TOKEN');
    }
    const newTokenId = crypto_1.default.randomUUID();
    const refreshExpiresMs = (0, jwt_1.parseDurationToMs)(env_1.env.JWT_REFRESH_EXPIRES_IN);
    const nextExpiresAt = new Date(Date.now() + refreshExpiresMs);
    const accessToken = buildAccessTokenForUser(storedToken.user);
    const nextRefreshToken = (0, jwt_1.signRefreshToken)({
        sub: storedToken.user.id,
        role: storedToken.user.role,
        jti: newTokenId,
        familyId: storedToken.familyId,
    });
    await prisma_1.prisma.$transaction([
        prisma_1.prisma.refreshToken.update({
            where: { id: storedToken.id },
            data: {
                revokedAt: new Date(),
                replacedByTokenId: newTokenId,
            },
        }),
        prisma_1.prisma.refreshToken.create({
            data: {
                id: newTokenId,
                userId: storedToken.user.id,
                tokenHash: (0, jwt_1.hashToken)(nextRefreshToken),
                familyId: storedToken.familyId,
                ipAddress: context.ipAddress ?? storedToken.ipAddress,
                userAgent: context.userAgent ?? storedToken.userAgent,
                deviceId: storedToken.deviceId,
                expiresAt: nextExpiresAt,
            },
        }),
    ]);
    await (0, audit_1.recordAuditLog)({
        userId: storedToken.user.id,
        role: storedToken.user.role,
        event: client_1.AuthEventType.TOKEN_REFRESH,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
    return {
        user: sanitizeUser(storedToken.user),
        tokens: {
            accessToken,
            refreshToken: nextRefreshToken,
            tokenType: 'Bearer',
            expiresIn: env_1.env.JWT_ACCESS_EXPIRES_IN,
        },
    };
}
async function logout(userId, role, rawRefreshToken, context) {
    const tokenHash = (0, jwt_1.hashToken)(rawRefreshToken);
    await prisma_1.prisma.refreshToken.updateMany({
        where: {
            userId,
            tokenHash,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
    await (0, audit_1.recordAuditLog)({
        userId,
        role,
        event: client_1.AuthEventType.LOGOUT,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
}
async function logoutAll(userId, role, context) {
    await prisma_1.prisma.refreshToken.updateMany({
        where: {
            userId,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
    await (0, audit_1.recordAuditLog)({
        userId,
        role,
        event: client_1.AuthEventType.LOGOUT_ALL,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
}
async function changePassword(userId, currentPassword, newPassword, context) {
    const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new errors_1.NotFoundError('User not found', 'USER_NOT_FOUND');
    }
    const matches = await (0, password_1.verifyPassword)(currentPassword, user.passwordHash);
    if (!matches) {
        throw new errors_1.UnauthorizedError('Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
    }
    if (currentPassword === newPassword) {
        throw new errors_1.BadRequestError('New password must be different from the current password', 'SAME_PASSWORD');
    }
    const nextPasswordHash = await (0, password_1.hashPassword)(newPassword);
    await prisma_1.prisma.$transaction([
        prisma_1.prisma.user.update({
            where: { id: userId },
            data: { passwordHash: nextPasswordHash },
        }),
        prisma_1.prisma.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        }),
    ]);
    await (0, audit_1.recordAuditLog)({
        userId,
        role: user.role,
        event: client_1.AuthEventType.PASSWORD_CHANGED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
}
async function requestPasswordReset(email, role, context) {
    const user = await prisma_1.prisma.user.findUnique({
        where: {
            email_role: {
                email: email.toLowerCase(),
                role,
            },
        },
    });
    if (!user) {
        return {
            sent: true,
        };
    }
    const rawToken = (0, jwt_1.generateOpaqueToken)(32);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await prisma_1.prisma.passwordResetToken.create({
        data: {
            userId: user.id,
            tokenHash: (0, jwt_1.hashToken)(rawToken),
            expiresAt,
        },
    });
    await (0, audit_1.recordAuditLog)({
        userId: user.id,
        role: user.role,
        event: client_1.AuthEventType.PASSWORD_RESET_REQUESTED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
    return {
        sent: true,
        ...(env_1.env.NODE_ENV !== 'production' ? { resetToken: rawToken } : {}),
    };
}
async function resetPassword(rawToken, newPassword, context) {
    const tokenHash = (0, jwt_1.hashToken)(rawToken);
    const resetRecord = await prisma_1.prisma.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: true },
    });
    if (!resetRecord || resetRecord.usedAt !== null || resetRecord.expiresAt <= new Date()) {
        throw new errors_1.BadRequestError('Invalid or expired password reset token', 'INVALID_RESET_TOKEN');
    }
    const nextPasswordHash = await (0, password_1.hashPassword)(newPassword);
    await prisma_1.prisma.$transaction([
        prisma_1.prisma.user.update({
            where: { id: resetRecord.userId },
            data: {
                passwordHash: nextPasswordHash,
                failedLoginAttempts: 0,
                lockedUntil: null,
            },
        }),
        prisma_1.prisma.passwordResetToken.update({
            where: { id: resetRecord.id },
            data: { usedAt: new Date() },
        }),
        prisma_1.prisma.refreshToken.updateMany({
            where: { userId: resetRecord.userId, revokedAt: null },
            data: { revokedAt: new Date() },
        }),
    ]);
    await (0, audit_1.recordAuditLog)({
        userId: resetRecord.userId,
        role: resetRecord.user.role,
        event: client_1.AuthEventType.PASSWORD_RESET_COMPLETED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
    });
}
//# sourceMappingURL=auth.service.js.map