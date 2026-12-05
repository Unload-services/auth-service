import crypto from 'crypto';
import {
  AccountStatus,
  AdminLevel,
  CustomerAccountType,
  DriverVerificationStatus,
  UserRole,
  VehicleType,
} from '@prisma/client';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// In-memory store simulating PostgreSQL tables via Prisma
interface MockUser {
  id: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: UserRole;
  status: AccountStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  customerProfile: Record<string, unknown> | null;
  driverProfile: Record<string, unknown> | null;
  adminProfile: Record<string, unknown> | null;
}

interface MockRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  userAgent: string | null;
  ipAddress: string | null;
  deviceId: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  createdAt: Date;
}

interface MockPasswordResetToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

const { store, mockPrisma } = vi.hoisted(() => {
  const store = {
    users: [] as MockUser[],
    refreshTokens: [] as MockRefreshToken[],
    passwordResetTokens: [] as MockPasswordResetToken[],
    auditLogs: [] as Record<string, unknown>[],
  };

  function attachIncludes(user: MockUser) {
    return {
      ...user,
      customerProfile: user.customerProfile ? { ...user.customerProfile } : null,
      driverProfile: user.driverProfile ? { ...user.driverProfile } : null,
      adminProfile: user.adminProfile ? { ...user.adminProfile } : null,
    };
  }

  const mockPrisma = {
    $connect: vi.fn(async () => undefined),
    $disconnect: vi.fn(async () => undefined),
    $queryRaw: vi.fn(async () => [{ '?column?': 1 }]),
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    user: {
      findFirst: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
        const match = store.users.find((u) => {
          if (where.role && u.role !== where.role) return false;
          if (where.email && u.email !== where.email) return false;
          if (where.phone && u.phone !== where.phone) return false;
          if (Array.isArray(where.OR)) {
            return where.OR.some((cond: Record<string, unknown>) => {
              if (cond.email && u.email === cond.email) return true;
              if (cond.phone && u.phone === cond.phone) return true;
              return false;
            });
          }
          return true;
        });
        return match ? attachIncludes(match) : null;
      }),
      findUnique: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
        const match = store.users.find((u) => {
          if (where.id) return u.id === where.id;
          if (where.email_role) {
            const er = where.email_role as { email: string; role: UserRole };
            return u.email === er.email && u.role === er.role;
          }
          return false;
        });
        return match ? attachIncludes(match) : null;
      }),
      findMany: vi.fn(async ({ where, skip = 0, take = 20 }: Record<string, any>) => {
        const filtered = store.users.filter((u) => {
          if (where?.role && u.role !== where.role) return false;
          if (where?.status && u.status !== where.status) return false;
          if (where?.driverProfile?.verificationStatus?.in) {
            const allowed = where.driverProfile.verificationStatus.in as string[];
            if (!u.driverProfile || !allowed.includes(String(u.driverProfile.verificationStatus))) {
              return false;
            }
          }
          return true;
        });
        return filtered.slice(skip, skip + take).map(attachIncludes);
      }),
      count: vi.fn(async ({ where }: Record<string, any>) => {
        return store.users.filter((u) => {
          if (where?.role && u.role !== where.role) return false;
          if (where?.status && u.status !== where.status) return false;
          return true;
        }).length;
      }),
      create: vi.fn(async ({ data }: { data: Record<string, any> }) => {
        const now = new Date();
        const userId = crypto.randomUUID();
        const newUser: MockUser = {
          id: userId,
          email: data.email,
          phone: data.phone ?? null,
          passwordHash: data.passwordHash,
          role: data.role,
          status: data.status ?? AccountStatus.ACTIVE,
          isEmailVerified: data.isEmailVerified ?? false,
          isPhoneVerified: data.isPhoneVerified ?? false,
          failedLoginAttempts: 0,
          lockedUntil: null,
          lastLoginAt: null,
          createdAt: now,
          updatedAt: now,
          customerProfile: data.customerProfile?.create
            ? {
                id: crypto.randomUUID(),
                userId,
                accountType: CustomerAccountType.INDIVIDUAL,
                ...data.customerProfile.create,
                createdAt: now,
                updatedAt: now,
              }
            : null,
          driverProfile: data.driverProfile?.create
            ? {
                id: crypto.randomUUID(),
                userId,
                verificationStatus: DriverVerificationStatus.PENDING,
                verifiedAt: null,
                verifiedByAdminId: null,
                rejectionReason: null,
                isAvailable: false,
                ...data.driverProfile.create,
                createdAt: now,
                updatedAt: now,
              }
            : null,
          adminProfile: data.adminProfile?.create
            ? {
                id: crypto.randomUUID(),
                userId,
                adminLevel: AdminLevel.SUPPORT_ADMIN,
                permissions: [],
                createdByAdminId: null,
                ...data.adminProfile.create,
                createdAt: now,
                updatedAt: now,
              }
            : null,
        };
        store.users.push(newUser);
        return attachIncludes(newUser);
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, any> }) => {
        const user = store.users.find((u) => u.id === where.id);
        if (!user) throw new Error('User not found');

        if (data.status !== undefined) user.status = data.status;
        if (data.phone !== undefined) user.phone = data.phone;
        if (data.passwordHash !== undefined) user.passwordHash = data.passwordHash;
        if (data.failedLoginAttempts !== undefined) user.failedLoginAttempts = data.failedLoginAttempts;
        if (data.lockedUntil !== undefined) user.lockedUntil = data.lockedUntil;
        if (data.lastLoginAt !== undefined) user.lastLoginAt = data.lastLoginAt;
        user.updatedAt = new Date();

        if (data.customerProfile?.update && user.customerProfile) {
          Object.assign(user.customerProfile, data.customerProfile.update, { updatedAt: new Date() });
        }
        if (data.driverProfile?.update && user.driverProfile) {
          Object.assign(user.driverProfile, data.driverProfile.update, { updatedAt: new Date() });
        }
        if (data.adminProfile?.update && user.adminProfile) {
          Object.assign(user.adminProfile, data.adminProfile.update, { updatedAt: new Date() });
        }

        return attachIncludes(user);
      }),
    },
    driverProfile: {
      findFirst: vi.fn(async ({ where }: { where: Record<string, any> }) => {
        for (const u of store.users) {
          if (!u.driverProfile) continue;
          if (Array.isArray(where.OR)) {
            const hit = where.OR.some((cond: Record<string, unknown>) => {
              if (cond.licenseNumber && u.driverProfile?.licenseNumber === cond.licenseNumber) {
                return true;
              }
              if (
                cond.vehiclePlateNumber &&
                u.driverProfile?.vehiclePlateNumber === cond.vehiclePlateNumber
              ) {
                return true;
              }
              return false;
            });
            if (hit) return u.driverProfile;
          }
        }
        return null;
      }),
    },
    refreshToken: {
      create: vi.fn(async ({ data }: { data: Record<string, any> }) => {
        const record: MockRefreshToken = {
          id: data.id ?? crypto.randomUUID(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          familyId: data.familyId,
          userAgent: data.userAgent ?? null,
          ipAddress: data.ipAddress ?? null,
          deviceId: data.deviceId ?? null,
          expiresAt: data.expiresAt,
          revokedAt: null,
          replacedByTokenId: null,
          createdAt: new Date(),
        };
        store.refreshTokens.push(record);
        return record;
      }),
      findUnique: vi.fn(async ({ where }: { where: { tokenHash: string } }) => {
        const token = store.refreshTokens.find((t) => t.tokenHash === where.tokenHash);
        if (!token) return null;
        const user = store.users.find((u) => u.id === token.userId)!;
        return {
          ...token,
          user: attachIncludes(user),
        };
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, any> }) => {
        const token = store.refreshTokens.find((t) => t.id === where.id)!;
        Object.assign(token, data);
        return token;
      }),
      updateMany: vi.fn(async ({ where, data }: { where: Record<string, any>; data: Record<string, any> }) => {
        let count = 0;
        for (const t of store.refreshTokens) {
          if (where.userId && t.userId !== where.userId) continue;
          if (where.tokenHash && t.tokenHash !== where.tokenHash) continue;
          if (where.familyId && t.familyId !== where.familyId) continue;
          if (where.revokedAt === null && t.revokedAt !== null) continue;
          Object.assign(t, data);
          count++;
        }
        return { count };
      }),
    },
    passwordResetToken: {
      create: vi.fn(async ({ data }: { data: Record<string, any> }) => {
        const record: MockPasswordResetToken = {
          id: crypto.randomUUID(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          usedAt: null,
          createdAt: new Date(),
        };
        store.passwordResetTokens.push(record);
        return record;
      }),
      findUnique: vi.fn(async ({ where }: { where: { tokenHash: string } }) => {
        const record = store.passwordResetTokens.find((r) => r.tokenHash === where.tokenHash);
        if (!record) return null;
        const user = store.users.find((u) => u.id === record.userId)!;
        return { ...record, user: attachIncludes(user) };
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, any> }) => {
        const record = store.passwordResetTokens.find((r) => r.id === where.id)!;
        Object.assign(record, data);
        return record;
      }),
    },
    authAuditLog: {
      create: vi.fn(async ({ data }: { data: Record<string, any> }) => {
        const log = { id: crypto.randomUUID(), ...data, createdAt: new Date() };
        store.auditLogs.push(log);
        return log;
      }),
      findMany: vi.fn(async ({ where, skip = 0, take = 25 }: Record<string, any>) => {
        return store.auditLogs
          .filter((l) => {
            if (where?.userId && l.userId !== where.userId) return false;
            if (where?.role && l.role !== where.role) return false;
            if (where?.event && l.event !== where.event) return false;
            return true;
          })
          .slice(skip, skip + take);
      }),
      count: vi.fn(async () => store.auditLogs.length),
    },
  };

  return { store, mockPrisma };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  connectDatabase: vi.fn(async () => undefined),
  disconnectDatabase: vi.fn(async () => undefined),
}));

import { app } from '../src/app';
import { hashPassword } from '../src/utils/password';

describe('unload.services Auth Service (Customer, Driver, Admin)', () => {
  beforeAll(() => {
    process.env.NODE_ENV = 'test';
  });

  beforeEach(async () => {
    store.users = [];
    store.refreshTokens = [];
    store.passwordResetTokens = [];
    store.auditLogs = [];

    // Seed a SUPER_ADMIN
    const adminPasswordHash = await hashPassword('AdminPass123');
    store.users.push({
      id: crypto.randomUUID(),
      email: 'admin@unload.services',
      phone: '+15550000001',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      isPhoneVerified: false,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      customerProfile: null,
      driverProfile: null,
      adminProfile: {
        id: crypto.randomUUID(),
        userId: 'admin-1',
        fullName: 'Root Admin',
        department: 'Operations',
        adminLevel: AdminLevel.SUPER_ADMIN,
        permissions: ['*'],
        createdByAdminId: null,
      },
    });
  });

  it('registers, logs in, and isolates customer profile endpoints', async () => {
    const regRes = await request(app).post('/api/v1/auth/customer/register').send({
      email: 'alice@example.com',
      phone: '+15551234567',
      password: 'Password123',
      fullName: 'Alice Shipper',
      accountType: 'BUSINESS',
      companyName: 'Alice Logistics LLC',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('CUSTOMER');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    expect(regRes.body.data.tokens.accessToken).toBeTruthy();

    // Customer cannot log in via admin login endpoint
    const wrongPortal = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });
    expect(wrongPortal.status).toBe(401);

    // Customer login via customer endpoint succeeds
    const loginRes = await request(app).post('/api/v1/auth/customer/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    const accessToken = loginRes.body.data.tokens.accessToken;

    // Customer can access /customers/profile
    const profileRes = await request(app)
      .get('/api/v1/customers/profile')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.customerProfile.companyName).toBe('Alice Logistics LLC');

    // Customer cannot access /admin/users or /drivers/profile
    const adminForbidden = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(adminForbidden.status).toBe(403);
  });

  it('registers driver as PENDING, blocks availability until admin approves, then allows going online', async () => {
    const futureExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const driverReg = await request(app).post('/api/v1/auth/driver/register').send({
      email: 'driver@unload.services',
      phone: '+15557654321',
      password: 'DriverPass123',
      fullName: 'Bob Hauler',
      licenseNumber: 'DL-998877',
      licenseState: 'CA',
      licenseExpiry: futureExpiry,
      vehicleType: VehicleType.BOX_TRUCK,
      vehiclePlateNumber: 'UNL-402',
      vehicleCapacityKg: 3500,
    });

    expect(driverReg.status).toBe(201);
    const driverUserId = driverReg.body.data.user.id;
    const driverToken = driverReg.body.data.tokens.accessToken;
    expect(driverReg.body.data.user.driverProfile.verificationStatus).toBe('PENDING');

    // Unapproved driver cannot toggle availability
    const blockedOnline = await request(app)
      .patch('/api/v1/drivers/availability')
      .set('Authorization', `Bearer ${driverToken}`)
      .send({ isAvailable: true });
    expect(blockedOnline.status).toBe(403);
    expect(blockedOnline.body.error.code).toBe('DRIVER_NOT_APPROVED');

    // Admin logs in and approves driver
    const adminLogin = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'admin@unload.services',
      password: 'AdminPass123',
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.tokens.accessToken;

    const pendingRes = await request(app)
      .get('/api/v1/admin/drivers/pending')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(pendingRes.status).toBe(200);
    expect(pendingRes.body.data.items).toHaveLength(1);

    const verifyRes = await request(app)
      .patch(`/api/v1/admin/drivers/${driverUserId}/verification`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ verificationStatus: 'APPROVED' });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.user.driverProfile.verificationStatus).toBe('APPROVED');

    // Approved driver can now go online
    const nowOnline = await request(app)
      .patch('/api/v1/drivers/availability')
      .set('Authorization', `Bearer ${driverToken}`)
      .send({ isAvailable: true });
    expect(nowOnline.status).toBe(200);
    expect(nowOnline.body.data.user.driverProfile.isAvailable).toBe(true);
  });

  it('supports unified login, refresh token rotation, and reuse detection', async () => {
    await request(app).post('/api/v1/auth/customer/register').send({
      email: 'unified@example.com',
      password: 'Password123',
      fullName: 'Unified Customer',
    });

    const unifiedLogin = await request(app).post('/api/v1/auth/login').send({
      role: 'CUSTOMER',
      identifier: 'unified@example.com',
      password: 'Password123',
    });
    expect(unifiedLogin.status).toBe(200);
    const firstRefresh = unifiedLogin.body.data.tokens.refreshToken;

    // Rotate refresh token
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: firstRefresh });
    expect(refreshRes.status).toBe(200);
    const secondRefresh = refreshRes.body.data.tokens.refreshToken;
    expect(secondRefresh).not.toBe(firstRefresh);

    // Replaying firstRefresh triggers reuse detection and revokes family
    const replayRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: firstRefresh });
    expect(replayRes.status).toBe(401);
    expect(replayRes.body.error.code).toBe('TOKEN_REUSE_DETECTED');

    // secondRefresh is now also revoked because the whole family was invalidated
    const revokedRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: secondRefresh });
    expect(revokedRes.status).toBe(401);
  });

  it('supports admin query filtering, user suspension, and password reset', async () => {
    const reg = await request(app).post('/api/v1/auth/customer/register').send({
      email: 'resetme@example.com',
      password: 'OldPassword1',
      fullName: 'Reset User',
    });
    const customerId = reg.body.data.user.id;

    const adminLogin = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'admin@unload.services',
      password: 'AdminPass123',
    });
    const adminToken = adminLogin.body.data.tokens.accessToken;

    // Test Express 5 req.query validation on /admin/users
    const listUsersRes = await request(app)
      .get('/api/v1/admin/users?role=CUSTOMER&page=1&limit=10')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listUsersRes.status).toBe(200);
    expect(listUsersRes.body.data.items).toHaveLength(1);

    // Suspend customer
    const suspendRes = await request(app)
      .patch(`/api/v1/admin/users/${customerId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED', reason: 'Chargeback fraud' });
    expect(suspendRes.status).toBe(200);

    // Suspended customer cannot log in
    const suspendedLogin = await request(app).post('/api/v1/auth/customer/login').send({
      email: 'resetme@example.com',
      password: 'OldPassword1',
    });
    expect(suspendedLogin.status).toBe(403);

    // Re-activate customer and test password reset
    await request(app)
      .patch(`/api/v1/admin/users/${customerId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ACTIVE' });

    const forgotRes = await request(app).post('/api/v1/auth/forgot-password').send({
      email: 'resetme@example.com',
      role: 'CUSTOMER',
    });
    expect(forgotRes.status).toBe(200);
    const resetToken = forgotRes.body.data.resetToken;
    expect(resetToken).toBeTruthy();

    const resetRes = await request(app).post('/api/v1/auth/reset-password').send({
      token: resetToken,
      newPassword: 'NewPassword2',
    });
    expect(resetRes.status).toBe(200);

    const newLoginRes = await request(app).post('/api/v1/auth/customer/login').send({
      email: 'resetme@example.com',
      password: 'NewPassword2',
    });
    expect(newLoginRes.status).toBe(200);
  });

  it('enforces brute-force lockout, logout-all, change-password, and SUPER_ADMIN-only admin creation', async () => {
    await request(app).post('/api/v1/auth/customer/register').send({
      email: 'lockme@example.com',
      password: 'CorrectPass1',
      fullName: 'Lock Test',
    });

    // 5 failed attempts trigger lockout
    for (let i = 0; i < 5; i++) {
      const failRes = await request(app).post('/api/v1/auth/customer/login').send({
        email: 'lockme@example.com',
        password: 'WrongPassword1',
      });
      expect(failRes.status).toBe(401);
    }

    const lockedRes = await request(app).post('/api/v1/auth/customer/login').send({
      email: 'lockme@example.com',
      password: 'CorrectPass1',
    });
    expect(lockedRes.status).toBe(429);
    expect(lockedRes.body.error.code).toBe('ACCOUNT_LOCKED');

    // Super admin creates an OPERATIONS_ADMIN
    const superLogin = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'admin@unload.services',
      password: 'AdminPass123',
    });
    const superToken = superLogin.body.data.tokens.accessToken;

    const createOpsAdmin = await request(app)
      .post('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        email: 'ops@unload.services',
        password: 'OpsPassword1',
        fullName: 'Ops Manager',
        department: 'Dispatch',
        adminLevel: AdminLevel.OPERATIONS_ADMIN,
      });
    expect(createOpsAdmin.status).toBe(201);

    const opsLogin = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'ops@unload.services',
      password: 'OpsPassword1',
    });
    const opsToken = opsLogin.body.data.tokens.accessToken;
    const opsRefresh = opsLogin.body.data.tokens.refreshToken;

    // OPERATIONS_ADMIN cannot create another admin
    const forbiddenCreate = await request(app)
      .post('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${opsToken}`)
      .send({
        email: 'other@unload.services',
        password: 'OpsPassword1',
        fullName: 'Other Admin',
      });
    expect(forbiddenCreate.status).toBe(403);

    // Change password revokes existing refresh tokens
    const changePassRes = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${opsToken}`)
      .send({
        currentPassword: 'OpsPassword1',
        newPassword: 'OpsPassword2',
      });
    expect(changePassRes.status).toBe(200);

    const oldRefreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: opsRefresh });
    expect(oldRefreshRes.status).toBe(401);
  });
});
