"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
const prisma_1 = require("./config/prisma");
async function bootstrap() {
    await (0, prisma_1.connectDatabase)();
    console.log('Connected to PostgreSQL via Prisma');
    const server = app_1.app.listen(env_1.env.PORT, () => {
        console.log(`${env_1.env.APP_NAME} listening on http://localhost:${env_1.env.PORT}`);
    });
    const shutdown = async (signal) => {
        console.log(`Received ${signal}. Shutting down gracefully...`);
        server.close(async () => {
            await (0, prisma_1.disconnectDatabase)();
            process.exit(0);
        });
    };
    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
}
bootstrap().catch(async (error) => {
    console.error('Failed to start auth-service:', error);
    await (0, prisma_1.disconnectDatabase)();
    process.exit(1);
});
//# sourceMappingURL=server.js.map