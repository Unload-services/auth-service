"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.hashToken = hashToken;
exports.generateOpaqueToken = generateOpaqueToken;
exports.parseDurationToMs = parseDurationToMs;
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const errors_1 = require("./errors");
function signAccessToken(payload) {
    const options = {
        expiresIn: env_1.env.JWT_ACCESS_EXPIRES_IN,
        issuer: env_1.env.APP_NAME,
    };
    return jsonwebtoken_1.default.sign({ ...payload, type: 'access' }, env_1.env.JWT_ACCESS_SECRET, options);
}
function signRefreshToken(payload) {
    const options = {
        expiresIn: env_1.env.JWT_REFRESH_EXPIRES_IN,
        issuer: env_1.env.APP_NAME,
    };
    return jsonwebtoken_1.default.sign({ ...payload, type: 'refresh' }, env_1.env.JWT_REFRESH_SECRET, options);
}
function verifyAccessToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET, {
            issuer: env_1.env.APP_NAME,
        });
        if (decoded.type !== 'access' || !decoded.sub || !decoded.role) {
            throw new errors_1.UnauthorizedError('Invalid access token payload', 'INVALID_ACCESS_TOKEN');
        }
        return decoded;
    }
    catch (error) {
        if (error instanceof errors_1.UnauthorizedError) {
            throw error;
        }
        throw new errors_1.UnauthorizedError('Invalid or expired access token', 'INVALID_ACCESS_TOKEN');
    }
}
function verifyRefreshToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_REFRESH_SECRET, {
            issuer: env_1.env.APP_NAME,
        });
        if (decoded.type !== 'refresh' || !decoded.sub || !decoded.jti || !decoded.familyId) {
            throw new errors_1.UnauthorizedError('Invalid refresh token payload', 'INVALID_REFRESH_TOKEN');
        }
        return decoded;
    }
    catch (error) {
        if (error instanceof errors_1.UnauthorizedError) {
            throw error;
        }
        throw new errors_1.UnauthorizedError('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }
}
function hashToken(token) {
    return crypto_1.default.createHash('sha256').update(token).digest('hex');
}
function generateOpaqueToken(bytes = 32) {
    return crypto_1.default.randomBytes(bytes).toString('hex');
}
function parseDurationToMs(duration) {
    const match = /^(\d+)([smhd])$/i.exec(duration.trim());
    if (!match) {
        // Fallback to 7 days if non-standard string
        return 7 * 24 * 60 * 60 * 1000;
    }
    const value = Number(match[1]);
    const unit = match[2].toLowerCase();
    switch (unit) {
        case 's':
            return value * 1000;
        case 'm':
            return value * 60 * 1000;
        case 'h':
            return value * 60 * 60 * 1000;
        case 'd':
            return value * 24 * 60 * 60 * 1000;
        default:
            return 7 * 24 * 60 * 60 * 1000;
    }
}
//# sourceMappingURL=jwt.js.map