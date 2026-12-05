import { AuthEventType, Prisma, UserRole } from '@prisma/client';
export interface AuditLogInput {
    userId?: string | null;
    role?: UserRole | null;
    event: AuthEventType;
    ipAddress?: string | null;
    userAgent?: string | null;
    metadata?: Prisma.InputJsonValue;
}
export declare function recordAuditLog(input: AuditLogInput): Promise<void>;
