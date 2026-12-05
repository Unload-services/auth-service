"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCustomerHandler = registerCustomerHandler;
exports.registerDriverHandler = registerDriverHandler;
exports.customerLoginHandler = customerLoginHandler;
exports.driverLoginHandler = driverLoginHandler;
exports.adminLoginHandler = adminLoginHandler;
exports.unifiedLoginHandler = unifiedLoginHandler;
exports.refreshTokenHandler = refreshTokenHandler;
exports.logoutHandler = logoutHandler;
exports.logoutAllHandler = logoutAllHandler;
exports.meHandler = meHandler;
exports.changePasswordHandler = changePasswordHandler;
exports.forgotPasswordHandler = forgotPasswordHandler;
exports.resetPasswordHandler = resetPasswordHandler;
const client_1 = require("@prisma/client");
const response_1 = require("../../utils/response");
const auth_service_1 = require("./auth.service");
function extractContext(req) {
    return {
        ipAddress: req.ip ?? req.socket.remoteAddress ?? null,
        userAgent: req.get('user-agent') ?? null,
    };
}
async function registerCustomerHandler(req, res) {
    const result = await (0, auth_service_1.registerCustomer)(req.body, extractContext(req));
    (0, response_1.sendCreated)(res, result, 'Customer registered successfully');
}
async function registerDriverHandler(req, res) {
    const result = await (0, auth_service_1.registerDriver)(req.body, extractContext(req));
    (0, response_1.sendCreated)(res, result, 'Driver registered successfully. Verification is pending admin review.');
}
async function customerLoginHandler(req, res) {
    const result = await (0, auth_service_1.loginByRole)(client_1.UserRole.CUSTOMER, req.body, extractContext(req));
    (0, response_1.sendSuccess)(res, result, 'Customer logged in successfully');
}
async function driverLoginHandler(req, res) {
    const result = await (0, auth_service_1.loginByRole)(client_1.UserRole.DRIVER, req.body, extractContext(req));
    (0, response_1.sendSuccess)(res, result, 'Driver logged in successfully');
}
async function adminLoginHandler(req, res) {
    const result = await (0, auth_service_1.loginByRole)(client_1.UserRole.ADMIN, req.body, extractContext(req));
    (0, response_1.sendSuccess)(res, result, 'Admin logged in successfully');
}
async function unifiedLoginHandler(req, res) {
    const body = req.body;
    const result = await (0, auth_service_1.loginByRole)(body.role, body, extractContext(req));
    (0, response_1.sendSuccess)(res, result, `${body.role} logged in successfully`);
}
async function refreshTokenHandler(req, res) {
    const result = await (0, auth_service_1.refreshSession)(req.body.refreshToken, extractContext(req));
    (0, response_1.sendSuccess)(res, result, 'Session refreshed successfully');
}
async function logoutHandler(req, res) {
    const user = req.user;
    await (0, auth_service_1.logout)(user.id, user.role, req.body.refreshToken, extractContext(req));
    (0, response_1.sendSuccess)(res, null, 'Logged out successfully');
}
async function logoutAllHandler(req, res) {
    const user = req.user;
    await (0, auth_service_1.logoutAll)(user.id, user.role, extractContext(req));
    (0, response_1.sendSuccess)(res, null, 'Logged out from all sessions');
}
async function meHandler(req, res) {
    (0, response_1.sendSuccess)(res, { user: req.user }, 'Authenticated user profile');
}
async function changePasswordHandler(req, res) {
    const user = req.user;
    await (0, auth_service_1.changePassword)(user.id, req.body.currentPassword, req.body.newPassword, extractContext(req));
    (0, response_1.sendSuccess)(res, null, 'Password updated successfully. Please log in again.');
}
async function forgotPasswordHandler(req, res) {
    const result = await (0, auth_service_1.requestPasswordReset)(req.body.email, req.body.role, extractContext(req));
    (0, response_1.sendSuccess)(res, result, 'If an account exists for that email and role, password reset instructions have been generated.');
}
async function resetPasswordHandler(req, res) {
    await (0, auth_service_1.resetPassword)(req.body.token, req.body.newPassword, extractContext(req));
    (0, response_1.sendSuccess)(res, null, 'Password reset successfully');
}
//# sourceMappingURL=auth.controller.js.map