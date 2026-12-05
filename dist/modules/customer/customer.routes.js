"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../../middleware/auth");
const validate_1 = require("../../middleware/validate");
const response_1 = require("../../utils/response");
const customer_controller_1 = require("./customer.controller");
const customer_schema_1 = require("./customer.schema");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.CUSTOMER));
router.get('/profile', (0, response_1.asyncHandler)(customer_controller_1.getCustomerProfileHandler));
router.patch('/profile', (0, validate_1.validateRequest)({ body: customer_schema_1.updateCustomerProfileSchema }), (0, response_1.asyncHandler)(customer_controller_1.updateCustomerProfileHandler));
exports.default = router;
//# sourceMappingURL=customer.routes.js.map