"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../../middleware/auth");
const rateLimit_1 = require("../../middleware/rateLimit");
const validate_1 = require("../../middleware/validate");
const response_1 = require("../../utils/response");
const auth_controller_1 = require("./auth.controller");
const auth_schema_1 = require("./auth.schema");
const router = (0, express_1.Router)();
// Customer registration & login
router.post('/customer/register', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.customerRegisterSchema }), (0, response_1.asyncHandler)(auth_controller_1.registerCustomerHandler));
router.post('/customer/login', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.roleLoginSchema }), (0, response_1.asyncHandler)(auth_controller_1.customerLoginHandler));
// Driver registration & login
router.post('/driver/register', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.driverRegisterSchema }), (0, response_1.asyncHandler)(auth_controller_1.registerDriverHandler));
router.post('/driver/login', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.roleLoginSchema }), (0, response_1.asyncHandler)(auth_controller_1.driverLoginHandler));
// Admin login (admins are provisioned by seed or SUPER_ADMIN)
router.post('/admin/login', rateLimit_1.strictAuthRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.roleLoginSchema }), (0, response_1.asyncHandler)(auth_controller_1.adminLoginHandler));
// Unified login endpoint (accepts role: CUSTOMER | DRIVER | ADMIN)
router.post('/login', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.unifiedLoginSchema }), (0, response_1.asyncHandler)(auth_controller_1.unifiedLoginHandler));
// Session management
router.post('/refresh', rateLimit_1.authRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.refreshTokenSchema }), (0, response_1.asyncHandler)(auth_controller_1.refreshTokenHandler));
router.post('/logout', auth_1.authenticate, (0, validate_1.validateRequest)({ body: auth_schema_1.logoutSchema }), (0, response_1.asyncHandler)(auth_controller_1.logoutHandler));
router.post('/logout-all', auth_1.authenticate, (0, response_1.asyncHandler)(auth_controller_1.logoutAllHandler));
router.get('/me', auth_1.authenticate, (0, response_1.asyncHandler)(auth_controller_1.meHandler));
// Password management
router.post('/change-password', auth_1.authenticate, rateLimit_1.strictAuthRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.changePasswordSchema }), (0, response_1.asyncHandler)(auth_controller_1.changePasswordHandler));
router.post('/forgot-password', rateLimit_1.strictAuthRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.forgotPasswordSchema }), (0, response_1.asyncHandler)(auth_controller_1.forgotPasswordHandler));
router.post('/reset-password', rateLimit_1.strictAuthRateLimiter, (0, validate_1.validateRequest)({ body: auth_schema_1.resetPasswordSchema }), (0, response_1.asyncHandler)(auth_controller_1.resetPasswordHandler));
exports.default = router;
//# sourceMappingURL=auth.routes.js.map