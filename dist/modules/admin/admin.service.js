"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAdminAccount = createAdminAccount;
exports.listUsers = listUsers;
exports.updateUserAccountStatus = updateUserAccountStatus;
exports.listPendingDrivers = listPendingDrivers;
exports.verifyDriverAccount = verifyDriverAccount;
exports.listAuditLogs = listAuditLogs;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../config/prisma");
const audit_1 = require("../../utils/audit");
const errors_1 = require("../../utils/errors");
const password_1 = require("../../utils/password");
const auth_service_1 = require("../auth/auth.service");
async function createAdminAccount(actorAdminId, input, context) {
    const existing = await prisma_1.prisma.user.findFirst({
        where: {
            role: client_1.UserRole.ADMIN,
            OR: [{ email: input.email }, ...(input.phone ? [{ phone: input.phone }] : [])],
        },
    });
    if (existing) {
        throw new errors_1.ConflictError('An admin account with this email or phone already exists', 'ADMIN_EXISTS');
    }
    const passwordHash = await (0, password_1.hashPassword)(input.password);
    const created = await prisma_1.prisma.user.create({
        data: {
            email: input.email,
            phone: input.phone ?? null,
            passwordHash,
            role: client_1.UserRole.ADMIN,
            status: client_1.AccountStatus.ACTIVE,
            isEmailVerified: true,
            adminProfile: {
                create: {
                    fullName: input.fullName,
                    department: input.department ?? null,
                    adminLevel: input.adminLevel,
                    permissions: input.permissions,
                    createdByAdminId: actorAdminId,
                },
            },
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    await (0, audit_1.recordAuditLog)({
        userId: actorAdminId,
        role: client_1.UserRole.ADMIN,
        event: client_1.AuthEventType.ADMIN_INVITED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        metadata: {
            createdAdminId: created.id,
            createdAdminEmail: created.email,
            adminLevel: input.adminLevel,
        },
    });
    return (0, auth_service_1.sanitizeUser)(created);
}
async function listUsers(query) {
    const skip = (query.page - 1) * query.limit;
    const where = {
        ...(query.role ? { role: query.role } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.search
            ? {
                OR: [
                    { email: { contains: query.search, mode: 'insensitive' } },
                    { phone: { contains: query.search, mode: 'insensitive' } },
                    {
                        customerProfile: {
                            fullName: { contains: query.search, mode: 'insensitive' },
                        },
                    },
                    {
                        driverProfile: {
                            fullName: { contains: query.search, mode: 'insensitive' },
                        },
                    },
                    {
                        adminProfile: {
                            fullName: { contains: query.search, mode: 'insensitive' },
                        },
                    },
                ],
            }
            : {}),
    };
    const [users, total] = await Promise.all([
        prisma_1.prisma.user.findMany({
            where,
            skip,
            take: query.limit,
            orderBy: { createdAt: 'desc' },
            include: {
                customerProfile: true,
                driverProfile: true,
                adminProfile: true,
            },
        }),
        prisma_1.prisma.user.count({ where }),
    ]);
    return {
        items: users.map(auth_service_1.sanitizeUser),
        pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit) || 1,
        },
    };
}
async function updateUserAccountStatus(actorAdminId, actorAdminLevel, targetUserId, input, context) {
    if (actorAdminId === targetUserId) {
        throw new errors_1.BadRequestError('Admins cannot modify their own account status', 'SELF_MODIFICATION_FORBIDDEN');
    }
    const targetUser = await prisma_1.prisma.user.findUnique({
        where: { id: targetUserId },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    if (!targetUser) {
        throw new errors_1.NotFoundError('Target user not found', 'USER_NOT_FOUND');
    }
    if (targetUser.role === client_1.UserRole.ADMIN && actorAdminLevel !== client_1.AdminLevel.SUPER_ADMIN) {
        throw new errors_1.ForbiddenError('Only SUPER_ADMIN can update another admin account status', 'SUPER_ADMIN_REQUIRED');
    }
    const shouldRevoke = input.status === client_1.AccountStatus.SUSPENDED || input.status === client_1.AccountStatus.DEACTIVATED;
    const [updatedUser] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.user.update({
            where: { id: targetUserId },
            data: {
                status: input.status,
                ...(shouldRevoke && targetUser.driverProfile
                    ? {
                        driverProfile: {
                            update: {
                                isAvailable: false,
                            },
                        },
                    }
                    : {}),
            },
            include: {
                customerProfile: true,
                driverProfile: true,
                adminProfile: true,
            },
        }),
        ...(shouldRevoke
            ? [
                prisma_1.prisma.refreshToken.updateMany({
                    where: { userId: targetUserId, revokedAt: null },
                    data: { revokedAt: new Date() },
                }),
            ]
            : []),
    ]);
    await (0, audit_1.recordAuditLog)({
        userId: actorAdminId,
        role: client_1.UserRole.ADMIN,
        event: client_1.AuthEventType.ACCOUNT_STATUS_UPDATED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        metadata: {
            targetUserId,
            targetRole: targetUser.role,
            previousStatus: targetUser.status,
            newStatus: input.status,
            reason: input.reason ?? null,
        },
    });
    return (0, auth_service_1.sanitizeUser)(updatedUser);
}
async function listPendingDrivers() {
    const drivers = await prisma_1.prisma.user.findMany({
        where: {
            role: client_1.UserRole.DRIVER,
            driverProfile: {
                verificationStatus: {
                    in: [client_1.DriverVerificationStatus.PENDING, client_1.DriverVerificationStatus.UNDER_REVIEW],
                },
            },
        },
        orderBy: { createdAt: 'asc' },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    return drivers.map(auth_service_1.sanitizeUser);
}
async function verifyDriverAccount(actorAdminId, targetUserId, input, context) {
    const targetUser = await prisma_1.prisma.user.findUnique({
        where: { id: targetUserId },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    if (!targetUser || targetUser.role !== client_1.UserRole.DRIVER || !targetUser.driverProfile) {
        throw new errors_1.NotFoundError('Driver account not found', 'DRIVER_NOT_FOUND');
    }
    const isApproved = input.verificationStatus === client_1.DriverVerificationStatus.APPROVED;
    const updated = await prisma_1.prisma.user.update({
        where: { id: targetUserId },
        data: {
            driverProfile: {
                update: {
                    verificationStatus: input.verificationStatus,
                    verifiedAt: isApproved ? new Date() : null,
                    verifiedByAdminId: isApproved ? actorAdminId : null,
                    rejectionReason: input.verificationStatus === client_1.DriverVerificationStatus.REJECTED
                        ? input.rejectionReason ?? 'Verification rejected'
                        : null,
                    ...(!isApproved ? { isAvailable: false } : {}),
                },
            },
        },
        include: {
            customerProfile: true,
            driverProfile: true,
            adminProfile: true,
        },
    });
    await (0, audit_1.recordAuditLog)({
        userId: actorAdminId,
        role: client_1.UserRole.ADMIN,
        event: client_1.AuthEventType.DRIVER_VERIFICATION_UPDATED,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        metadata: {
            driverUserId: targetUserId,
            verificationStatus: input.verificationStatus,
            rejectionReason: input.rejectionReason ?? null,
        },
    });
    return (0, auth_service_1.sanitizeUser)(updated);
}
async function listAuditLogs(query) {
    const skip = (query.page - 1) * query.limit;
    const where = {
        ...(query.userId ? { userId: query.userId } : {}),
        ...(query.role ? { role: query.role } : {}),
        ...(query.event ? { event: query.event } : {}),
    };
    const [items, total] = await Promise.all([
        prisma_1.prisma.authAuditLog.findMany({
            where,
            skip,
            take: query.limit,
            orderBy: { createdAt: 'desc' },
        }),
        prisma_1.prisma.authAuditLog.count({ where }),
    ]);
    return {
        items,
        pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit) || 1,
        },
    };
}
//# sourceMappingURL=admin.service.js.map