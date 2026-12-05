"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDriverProfileHandler = getDriverProfileHandler;
exports.updateDriverProfileHandler = updateDriverProfileHandler;
exports.updateDriverAvailabilityHandler = updateDriverAvailabilityHandler;
const response_1 = require("../../utils/response");
const driver_service_1 = require("./driver.service");
async function getDriverProfileHandler(req, res) {
    const user = await (0, driver_service_1.getDriverProfile)(req.user.id);
    (0, response_1.sendSuccess)(res, { user }, 'Driver profile fetched successfully');
}
async function updateDriverProfileHandler(req, res) {
    const user = await (0, driver_service_1.updateDriverProfile)(req.user.id, req.body);
    (0, response_1.sendSuccess)(res, { user }, 'Driver profile updated successfully');
}
async function updateDriverAvailabilityHandler(req, res) {
    const user = await (0, driver_service_1.setDriverAvailability)(req.user.id, req.body.isAvailable);
    (0, response_1.sendSuccess)(res, { user }, `Driver availability set to ${req.body.isAvailable ? 'available' : 'offline'}`);
}
//# sourceMappingURL=driver.controller.js.map