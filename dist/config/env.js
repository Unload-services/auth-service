"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().positive().default(4000),
    APP_NAME: zod_1.z.string().default('unload.services-auth'),
    CORS_ORIGIN: zod_1.z.string().default('*'),
    DATABASE_URL: zod_1.z
        .string()
        .min(1, 'DATABASE_URL is required')
        .default('postgresql://postgres:postgres@localhost:5432/unload_auth_db?schema=public'),
    DIRECT_URL: zod_1.z.string().optional(),
    JWT_ACCESS_SECRET: zod_1.z
        .string()
        .min(16, 'JWT_ACCESS_SECRET must be at least 16 characters')
        .default('dev-unload-services-access-secret-change-in-production-32chars'),
    JWT_REFRESH_SECRET: zod_1.z
        .string()
        .min(16, 'JWT_REFRESH_SECRET must be at least 16 characters')
        .default('dev-unload-services-refresh-secret-change-in-production-32chars'),
    JWT_ACCESS_EXPIRES_IN: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    BCRYPT_SALT_ROUNDS: zod_1.z.coerce.number().int().min(4).max(15).default(12),
    MAX_FAILED_LOGIN_ATTEMPTS: zod_1.z.coerce.number().int().min(1).max(20).default(5),
    ACCOUNT_LOCK_MINUTES: zod_1.z.coerce.number().int().min(1).max(1440).default(15),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
}
exports.env = parsed.data;
//# sourceMappingURL=env.js.map