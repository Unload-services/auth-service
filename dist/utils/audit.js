"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAuditLog = recordAuditLog;
const prisma_1 = require("../config/prisma");
async function recordAuditLog(input) {
    try {
        await prisma_1.prisma.authAuditLog.create({
            data: {
                userId: input.userId ?? null,
                role: input.role ?? null,
                event: input.event,
                ipAddress: input.ipAddress ?? null,
                userAgent: input.userAgent ?? null,
                metadata: input.metadata,
            },
        });
    }
    catch (error) {
        // Audit logging should not mask primary auth responses
        console.error('Failed to record auth audit log:', error);
    }
}
//# sourceMappingURL=audit.js.map