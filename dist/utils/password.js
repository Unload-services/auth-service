"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("../config/env");
async function hashPassword(plainPassword) {
    return bcryptjs_1.default.hash(plainPassword, env_1.env.BCRYPT_SALT_ROUNDS);
}
async function verifyPassword(plainPassword, passwordHash) {
    return bcryptjs_1.default.compare(plainPassword, passwordHash);
}
//# sourceMappingURL=password.js.map