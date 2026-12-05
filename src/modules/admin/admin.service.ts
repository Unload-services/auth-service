import {
  AccountStatus,
  AdminLevel,
  AuthEventType,
  DriverVerificationStatus,
  Prisma,
  UserRole,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordAuditLog } from '../../utils/audit';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { hashPassword } from '../../utils/password';
import { RequestContext, sanitizeUser } from '../auth/auth.service';
import {
  CreateAdminInput,
  ListAuditLogsQuery,
  ListUsersQuery,
  UpdateAccountStatusInput,
  VerifyDriverInput,
} from './admin.schema';

export async function createAdminAccount(
  actorAdminId: string,
  input: CreateAdminInput,
  context: RequestContext,
) {
  const existing = await prisma.user.findFirst({
    where: {
      role: UserRole.ADMIN,
      OR: [{ email: input.email }, ...(input.phone ? [{ phone: input.phone }] : [])],
    },
  });

  if (existing) {
    throw new ConflictError('An admin account with this email or phone already exists', 'ADMIN_EXISTS');
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.user.create({
    data: {
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE,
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

  await recordAuditLog({
    userId: actorAdminId,
    role: UserRole.ADMIN,
    event: AuthEventType.ADMIN_INVITED,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    metadata: {
      createdAdminId: created.id,
      createdAdminEmail: created.email,
      adminLevel: input.adminLevel,
    },
  });

  return sanitizeUser(created);
}

export async function listUsers(query: ListUsersQuery) {
  const skip = (query.page - 1) * query.limit;

  const where: Prisma.UserWhereInput = {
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
    prisma.user.findMany({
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
    prisma.user.count({ where }),
  ]);

  return {
    items: users.map(sanitizeUser),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function updateUserAccountStatus(
  actorAdminId: string,
  actorAdminLevel: AdminLevel,
  targetUserId: string,
  input: UpdateAccountStatusInput,
  context: RequestContext,
) {
  if (actorAdminId === targetUserId) {
    throw new BadRequestError('Admins cannot modify their own account status', 'SELF_MODIFICATION_FORBIDDEN');
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: {
      customerProfile: true,
      driverProfile: true,
      adminProfile: true,
    },
  });

  if (!targetUser) {
    throw new NotFoundError('Target user not found', 'USER_NOT_FOUND');
  }

  if (targetUser.role === UserRole.ADMIN && actorAdminLevel !== AdminLevel.SUPER_ADMIN) {
    throw new ForbiddenError(
      'Only SUPER_ADMIN can update another admin account status',
      'SUPER_ADMIN_REQUIRED',
    );
  }

  const shouldRevoke =
    input.status === AccountStatus.SUSPENDED || input.status === AccountStatus.DEACTIVATED;

  const [updatedUser] = await prisma.$transaction([
    prisma.user.update({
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
          prisma.refreshToken.updateMany({
            where: { userId: targetUserId, revokedAt: null },
            data: { revokedAt: new Date() },
          }),
        ]
      : []),
  ]);

  await recordAuditLog({
    userId: actorAdminId,
    role: UserRole.ADMIN,
    event: AuthEventType.ACCOUNT_STATUS_UPDATED,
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

  return sanitizeUser(updatedUser);
}

export async function listPendingDrivers() {
  const drivers = await prisma.user.findMany({
    where: {
      role: UserRole.DRIVER,
      driverProfile: {
        verificationStatus: {
          in: [DriverVerificationStatus.PENDING, DriverVerificationStatus.UNDER_REVIEW],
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

  return drivers.map(sanitizeUser);
}

export async function verifyDriverAccount(
  actorAdminId: string,
  targetUserId: string,
  input: VerifyDriverInput,
  context: RequestContext,
) {
  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: {
      customerProfile: true,
      driverProfile: true,
      adminProfile: true,
    },
  });

  if (!targetUser || targetUser.role !== UserRole.DRIVER || !targetUser.driverProfile) {
    throw new NotFoundError('Driver account not found', 'DRIVER_NOT_FOUND');
  }

  const isApproved = input.verificationStatus === DriverVerificationStatus.APPROVED;

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      driverProfile: {
        update: {
          verificationStatus: input.verificationStatus,
          verifiedAt: isApproved ? new Date() : null,
          verifiedByAdminId: isApproved ? actorAdminId : null,
          rejectionReason:
            input.verificationStatus === DriverVerificationStatus.REJECTED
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

  await recordAuditLog({
    userId: actorAdminId,
    role: UserRole.ADMIN,
    event: AuthEventType.DRIVER_VERIFICATION_UPDATED,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    metadata: {
      driverUserId: targetUserId,
      verificationStatus: input.verificationStatus,
      rejectionReason: input.rejectionReason ?? null,
    },
  });

  return sanitizeUser(updated);
}

export async function listAuditLogs(query: ListAuditLogsQuery) {
  const skip = (query.page - 1) * query.limit;

  const where: Prisma.AuthAuditLogWhereInput = {
    ...(query.userId ? { userId: query.userId } : {}),
    ...(query.role ? { role: query.role } : {}),
    ...(query.event ? { event: query.event } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.authAuditLog.findMany({
      where,
      skip,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.authAuditLog.count({ where }),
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
