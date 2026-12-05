"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminProfileHandler = getAdminProfileHandler;
exports.createAdminHandler = createAdminHandler;
exports.listUsersHandler = listUsersHandler;
exports.updateUserStatusHandler = updateUserStatusHandler;
exports.listPendingDriversHandler = listPendingDriversHandler;
exports.verifyDriverHandler = verifyDriverHandler;
exports.listAuditLogsHandler = listAuditLogsHandler;
const response_1 = require("../../utils/response");
const admin_service_1 = require("./admin.service");
function extractContext(req) {
    return {
        ipAddress: req.ip ?? req.socket.remoteAddress ?? null,
        userAgent: req.get('user-agent') ?? null,
    };
}
async function getAdminProfileHandler(req, res) {
    (0, response_1.sendSuccess)(res, { user: req.user }, 'Admin profile fetched successfully');
}
async function createAdminHandler(req, res) {
    const admin = await (0, admin_service_1.createAdminAccount)(req.user.id, req.body, extractContext(req));
    (0, response_1.sendCreated)(res, { user: admin }, 'Admin account created successfully');
}
async function listUsersHandler(req, res) {
    const result = await (0, admin_service_1.listUsers)(req.query);
    (0, response_1.sendSuccess)(res, result, 'Users fetched successfully');
}
async function updateUserStatusHandler(req, res) {
    const user = await (0, admin_service_1.updateUserAccountStatus)(req.user.id, req.user.adminProfile.adminLevel, String(req.params.userId), req.body, extractContext(req));
    (0, response_1.sendSuccess)(res, { user }, 'Account status updated successfully');
}
async function listPendingDriversHandler(_req, res) {
    const drivers = await (0, admin_service_1.listPendingDrivers)();
    (0, response_1.sendSuccess)(res, { items: drivers }, 'Pending drivers fetched successfully');
}
async function verifyDriverHandler(req, res) {
    const driver = await (0, admin_service_1.verifyDriverAccount)(req.user.id, String(req.params.userId), req.body, extractContext(req));
    (0, response_1.sendSuccess)(res, { user: driver }, 'Driver verification status updated');
}
async function listAuditLogsHandler(req, res) {
    const result = await (0, admin_service_1.listAuditLogs)(req.query);
    (0, response_1.sendSuccess)(res, result, 'Audit logs fetched successfully');
}
//# sourceMappingURL=admin.controller.js.map