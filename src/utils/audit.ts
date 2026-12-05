import { AuthEventType, Prisma, UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';

export interface AuditLogInput {
  userId?: string | null;
  role?: UserRole | null;
  event: AuthEventType;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Prisma.InputJsonValue;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.authAuditLog.create({
      data: {
        userId: input.userId ?? null,
        role: input.role ?? null,
        event: input.event,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        metadata: input.metadata,
      },
    });
  } catch (error) {
    // Audit logging should not mask primary auth responses
    console.error('Failed to record auth audit log:', error);
  }
}
