"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../../middleware/auth");
const validate_1 = require("../../middleware/validate");
const response_1 = require("../../utils/response");
const driver_controller_1 = require("./driver.controller");
const driver_schema_1 = require("./driver.schema");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.DRIVER));
router.get('/profile', (0, response_1.asyncHandler)(driver_controller_1.getDriverProfileHandler));
router.patch('/profile', (0, validate_1.validateRequest)({ body: driver_schema_1.updateDriverProfileSchema }), (0, response_1.asyncHandler)(driver_controller_1.updateDriverProfileHandler));
router.patch('/availability', auth_1.requireApprovedDriver, (0, validate_1.validateRequest)({ body: driver_schema_1.updateDriverAvailabilitySchema }), (0, response_1.asyncHandler)(driver_controller_1.updateDriverAvailabilityHandler));
exports.default = router;
//# sourceMappingURL=driver.routes.js.map