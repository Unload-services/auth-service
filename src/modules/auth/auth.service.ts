import crypto from 'crypto';
import {
  AccountStatus,
  AdminProfile,
  AuthEventType,
  CustomerProfile,
  DriverProfile,
  User,
  UserRole,
} from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { recordAuditLog } from '../../utils/audit';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
} from '../../utils/errors';
import {
  generateOpaqueToken,
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt';
import { hashPassword, verifyPassword } from '../../utils/password';
import { CustomerRegisterInput, DriverRegisterInput, RoleLoginInput } from './auth.schema';

export interface RequestContext {
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceId?: string | null;
}

type UserWithProfiles = User & {
  customerProfile: CustomerProfile | null;
  driverProfile: DriverProfile | null;
  adminProfile: AdminProfile | null;
};

export function sanitizeUser(user: UserWithProfiles) {
  const {
    passwordHash: _passwordHash,
    failedLoginAttempts: _failedAttempts,
    lockedUntil: _lockedUntil,
    ...safeUser
  } = user;

  return safeUser;
}

function buildAccessTokenForUser(user: UserWithProfiles): string {
  return signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    adminLevel: user.adminProfile?.adminLevel,
    driverVerificationStatus: user.driverProfile?.verificationStatus,
  });
}

async function issueSessionTokens(
  user: UserWithProfiles,
  context: RequestContext,
  existingFamilyId?: string,
) {
  const tokenId = crypto.randomUUID();
  const familyId = existingFamilyId ?? crypto.randomUUID();
  const refreshExpiresMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
  const expiresAt = new Date(Date.now() + refreshExpiresMs);

  const accessToken = buildAccessTokenForUser(user);
  const refreshToken = signRefreshToken({
    sub: user.id,
    role: user.role,
    jti: tokenId,
    familyId,
  });

  await prisma.refreshToken.create({
    data: {
      id: tokenId,
      userId: user.id,
      tokenHash: hashToken(refreshToken),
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
    tokenType: 'Bearer' as const,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  };
}

export async function registerCustomer(input: CustomerRegisterInput, context: RequestContext) {
  const existing = await prisma.user.findFirst({
    where: {
      role: UserRole.CUSTOMER,
      OR: [{ email: input.email }, ...(input.phone ? [{ phone: input.phone }] : [])],
    },
  });

  if (existing) {
    throw new ConflictError(
      'A customer account with this email or phone already exists',
      'CUSTOMER_ALREADY_EXISTS',
    );
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
      role: UserRole.CUSTOMER,
      status: AccountStatus.ACTIVE,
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

  await recordAuditLog({
    userId: user.id,
    role: UserRole.CUSTOMER,
    event: AuthEventType.REGISTER,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    user: sanitizeUser(user),
    tokens,
  };
}

export async function registerDriver(input: DriverRegisterInput, context: RequestContext) {
  const existingUser = await prisma.user.findFirst({
    where: {
      role: UserRole.DRIVER,
      OR: [{ email: input.email }, { phone: input.phone }],
    },
  });

  if (existingUser) {
    throw new ConflictError(
      'A driver account with this email or phone already exists',
      'DRIVER_ALREADY_EXISTS',
    );
  }

  const existingDriverDetails = await prisma.driverProfile.findFirst({
    where: {
      OR: [
        { licenseNumber: input.licenseNumber },
        { vehiclePlateNumber: input.vehiclePlateNumber },
      ],
    },
  });

  if (existingDriverDetails) {
    throw new ConflictError(
      'License number or vehicle plate number is already registered',
      'DRIVER_VEHICLE_CONFLICT',
    );
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: UserRole.DRIVER,
      status: AccountStatus.ACTIVE,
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

  await recordAuditLog({
    userId: user.id,
    role: UserRole.DRIVER,
    event: AuthEventType.REGISTER,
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

export async function loginByRole(
  role: UserRole,
  input: RoleLoginInput,
  context: RequestContext,
) {
  const rawIdentifier = (input.identifier ?? input.email ?? input.phone ?? '').trim();
  const normalizedEmail = rawIdentifier.includes('@') ? rawIdentifier.toLowerCase() : undefined;

  const user = await prisma.user.findFirst({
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
    await recordAuditLog({
      role,
      event: AuthEventType.LOGIN_FAILED,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { reason: 'USER_NOT_FOUND', identifier: rawIdentifier },
    });
    throw new UnauthorizedError('Invalid credentials', 'INVALID_CREDENTIALS');
  }

  if (user.status === AccountStatus.SUSPENDED || user.status === AccountStatus.DEACTIVATED) {
    await recordAuditLog({
      userId: user.id,
      role,
      event: AuthEventType.LOGIN_FAILED,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { reason: `ACCOUNT_${user.status}` },
    });
    throw new ForbiddenError(`Account is ${user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new TooManyRequestsError(
      `Account temporarily locked due to failed login attempts. Try again after ${user.lockedUntil.toISOString()}`,
      'ACCOUNT_LOCKED',
    );
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);

  if (!isPasswordValid) {
    const nextAttempts = user.failedLoginAttempts + 1;
    const shouldLock = nextAttempts >= env.MAX_FAILED_LOGIN_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + env.ACCOUNT_LOCK_MINUTES * 60 * 1000)
      : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: shouldLock ? 0 : nextAttempts,
        lockedUntil,
      },
    });

    await recordAuditLog({
      userId: user.id,
      role,
      event: shouldLock ? AuthEventType.ACCOUNT_LOCKED : AuthEventType.LOGIN_FAILED,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { failedAttempts: nextAttempts },
    });

    throw new UnauthorizedError('Invalid credentials', 'INVALID_CREDENTIALS');
  }

  const updatedUser = await prisma.user.update({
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

  await recordAuditLog({
    userId: updatedUser.id,
    role,
    event: AuthEventType.LOGIN_SUCCESS,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    user: sanitizeUser(updatedUser),
    tokens,
  };
}

export async function refreshSession(rawRefreshToken: string, context: RequestContext) {
  const payload = verifyRefreshToken(rawRefreshToken);
  const tokenHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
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
    throw new UnauthorizedError('Refresh token not recognized', 'INVALID_REFRESH_TOKEN');
  }

  // Detect token reuse and revoke entire token family
  if (storedToken.revokedAt !== null) {
    await prisma.refreshToken.updateMany({
      where: { familyId: storedToken.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await recordAuditLog({
      userId: storedToken.userId,
      role: storedToken.user.role,
      event: AuthEventType.TOKEN_REUSE_DETECTED,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { familyId: storedToken.familyId },
    });

    throw new UnauthorizedError(
      'Refresh token reuse detected. Session family revoked.',
      'TOKEN_REUSE_DETECTED',
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new UnauthorizedError('Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
  }

  if (
    storedToken.user.status === AccountStatus.SUSPENDED ||
    storedToken.user.status === AccountStatus.DEACTIVATED
  ) {
    throw new ForbiddenError(
      `Account is ${storedToken.user.status.toLowerCase()}`,
      'ACCOUNT_INACTIVE',
    );
  }

  if (storedToken.userId !== payload.sub) {
    throw new UnauthorizedError('Refresh token subject mismatch', 'INVALID_REFRESH_TOKEN');
  }

  const newTokenId = crypto.randomUUID();
  const refreshExpiresMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
  const nextExpiresAt = new Date(Date.now() + refreshExpiresMs);

  const accessToken = buildAccessTokenForUser(storedToken.user);
  const nextRefreshToken = signRefreshToken({
    sub: storedToken.user.id,
    role: storedToken.user.role,
    jti: newTokenId,
    familyId: storedToken.familyId,
  });

  await prisma.$transaction([
    prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        revokedAt: new Date(),
        replacedByTokenId: newTokenId,
      },
    }),
    prisma.refreshToken.create({
      data: {
        id: newTokenId,
        userId: storedToken.user.id,
        tokenHash: hashToken(nextRefreshToken),
        familyId: storedToken.familyId,
        ipAddress: context.ipAddress ?? storedToken.ipAddress,
        userAgent: context.userAgent ?? storedToken.userAgent,
        deviceId: storedToken.deviceId,
        expiresAt: nextExpiresAt,
      },
    }),
  ]);

  await recordAuditLog({
    userId: storedToken.user.id,
    role: storedToken.user.role,
    event: AuthEventType.TOKEN_REFRESH,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    user: sanitizeUser(storedToken.user),
    tokens: {
      accessToken,
      refreshToken: nextRefreshToken,
      tokenType: 'Bearer' as const,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    },
  };
}

export async function logout(
  userId: string,
  role: UserRole,
  rawRefreshToken: string,
  context: RequestContext,
) {
  const tokenHash = hashToken(rawRefreshToken);

  await prisma.refreshToken.updateMany({
    where: {
      userId,
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  await recordAuditLog({
    userId,
    role,
    event: AuthEventType.LOGOUT,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function logoutAll(userId: string, role: UserRole, context: RequestContext) {
  await prisma.refreshToken.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  await recordAuditLog({
    userId,
    role,
    event: AuthEventType.LOGOUT_ALL,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  context: RequestContext,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const matches = await verifyPassword(currentPassword, user.passwordHash);
  if (!matches) {
    throw new UnauthorizedError('Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }

  if (currentPassword === newPassword) {
    throw new BadRequestError(
      'New password must be different from the current password',
      'SAME_PASSWORD',
    );
  }

  const nextPasswordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { passwordHash: nextPasswordHash },
    }),
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await recordAuditLog({
    userId,
    role: user.role,
    event: AuthEventType.PASSWORD_CHANGED,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function requestPasswordReset(
  email: string,
  role: UserRole,
  context: RequestContext,
) {
  const user = await prisma.user.findUnique({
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

  const rawToken = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    },
  });

  await recordAuditLog({
    userId: user.id,
    role: user.role,
    event: AuthEventType.PASSWORD_RESET_REQUESTED,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    sent: true,
    ...(env.NODE_ENV !== 'production' ? { resetToken: rawToken } : {}),
  };
}

export async function resetPassword(
  rawToken: string,
  newPassword: string,
  context: RequestContext,
) {
  const tokenHash = hashToken(rawToken);

  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!resetRecord || resetRecord.usedAt !== null || resetRecord.expiresAt <= new Date()) {
    throw new BadRequestError('Invalid or expired password reset token', 'INVALID_RESET_TOKEN');
  }

  const nextPasswordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: {
        passwordHash: nextPasswordHash,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: resetRecord.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await recordAuditLog({
    userId: resetRecord.userId,
    role: resetRecord.user.role,
    event: AuthEventType.PASSWORD_RESET_COMPLETED,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}
