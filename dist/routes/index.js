"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../config/prisma");
const admin_routes_1 = __importDefault(require("../modules/admin/admin.routes"));
const auth_routes_1 = __importDefault(require("../modules/auth/auth.routes"));
const customer_routes_1 = __importDefault(require("../modules/customer/customer.routes"));
const driver_routes_1 = __importDefault(require("../modules/driver/driver.routes"));
const router = (0, express_1.Router)();
router.get('/health', async (_req, res) => {
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        res.status(200).json({
            success: true,
            service: 'unload.services-auth',
            status: 'healthy',
            database: 'connected',
            timestamp: new Date().toISOString(),
        });
    }
    catch {
        res.status(503).json({
            success: false,
            service: 'unload.services-auth',
            status: 'unhealthy',
            database: 'disconnected',
            timestamp: new Date().toISOString(),
        });
    }
});
router.use('/auth', auth_routes_1.default);
router.use('/customers', customer_routes_1.default);
router.use('/drivers', driver_routes_1.default);
router.use('/admin', admin_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map