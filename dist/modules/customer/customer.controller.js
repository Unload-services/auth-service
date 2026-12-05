"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomerProfileHandler = getCustomerProfileHandler;
exports.updateCustomerProfileHandler = updateCustomerProfileHandler;
const response_1 = require("../../utils/response");
const customer_service_1 = require("./customer.service");
async function getCustomerProfileHandler(req, res) {
    const user = await (0, customer_service_1.getCustomerProfile)(req.user.id);
    (0, response_1.sendSuccess)(res, { user }, 'Customer profile fetched successfully');
}
async function updateCustomerProfileHandler(req, res) {
    const user = await (0, customer_service_1.updateCustomerProfile)(req.user.id, req.body);
    (0, response_1.sendSuccess)(res, { user }, 'Customer profile updated successfully');
}
//# sourceMappingURL=customer.controller.js.map