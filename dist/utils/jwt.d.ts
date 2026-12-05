import { UserRole, AccountStatus, AdminLevel, DriverVerificationStatus } from '@prisma/client';
export interface AccessTokenPayload {
    sub: string;
    email: string;
    role: UserRole;
    status: AccountStatus;
    adminLevel?: AdminLevel;
    driverVerificationStatus?: DriverVerificationStatus;
    type: 'access';
}
export interface RefreshTokenPayload {
    sub: string;
    role: UserRole;
    jti: string;
    familyId: string;
    type: 'refresh';
}
export declare function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string;
export declare function signRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>): string;
export declare function verifyAccessToken(token: string): AccessTokenPayload;
export declare function verifyRefreshToken(token: string): RefreshTokenPayload;
export declare function hashToken(token: string): string;
export declare function generateOpaqueToken(bytes?: number): string;
export declare function parseDurationToMs(duration: string): number;
