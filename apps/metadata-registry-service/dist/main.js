"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const platform_fastify_1 = require("@nestjs/platform-fastify");
const app_module_1 = require("./modules/app.module");
const prometheus_registry_1 = require("./providers/prometheus.registry");
async function bootstrap() {
    const logger = new common_1.Logger("Bootstrap");
    const app = await core_1.NestFactory.create(app_module_1.AppModule, new platform_fastify_1.FastifyAdapter({
        logger: true
    }));
    (0, prometheus_registry_1.initializeMetrics)();
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }));
    const port = process.env.PORT ?? "5001";
    const host = process.env.HOST ?? "0.0.0.0";
    await app.listen({ port: Number(port), host });
    logger.log(`Metadata Registry service running on http://${host}:${port}`);
}
bootstrap().catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to bootstrap Metadata Registry service", error);
    process.exit(1);
});
//# sourceMappingURL=main.js.map