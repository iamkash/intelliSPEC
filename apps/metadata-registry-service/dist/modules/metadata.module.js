"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetadataModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const metadata_registry_1 = require("@intellispec/metadata-registry");
const metadata_controller_1 = require("../routes/metadata.controller");
const health_controller_1 = require("../routes/health.controller");
const metrics_controller_1 = require("../routes/metrics.controller");
const mappings_controller_1 = require("../routes/mappings.controller");
const schema_controller_1 = require("../routes/schema.controller");
const tokens_1 = require("./tokens");
const postgres_metadata_repository_1 = require("../providers/postgres-metadata.repository");
const kafka_event_publisher_1 = require("../providers/kafka-event-publisher");
const in_memory_event_publisher_1 = require("../providers/in-memory-event-publisher");
let MetadataModule = class MetadataModule {
};
exports.MetadataModule = MetadataModule;
exports.MetadataModule = MetadataModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        controllers: [metadata_controller_1.MetadataController, health_controller_1.HealthController, metrics_controller_1.MetricsController, mappings_controller_1.MappingsController, schema_controller_1.MetadataSchemaController],
        providers: [
            {
                provide: tokens_1.METADATA_REPOSITORY,
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const logger = new common_1.Logger("MetadataRepositoryFactory");
                    const configuredDriver = config.get("METADATA_REPOSITORY_DRIVER", { infer: true });
                    const nodeEnv = (config.get("NODE_ENV", { infer: true }) ?? process.env.NODE_ENV ?? "development").toLowerCase();
                    const defaultDriver = nodeEnv === "development" ? "memory" : "postgres";
                    const driver = configuredDriver ?? defaultDriver;
                    if (driver === "postgres") {
                        const connectionString = config.get("DATABASE_URL", { infer: true }) ?? process.env.DATABASE_URL;
                        if (!connectionString) {
                            throw new Error("DATABASE_URL is required when using the Postgres metadata repository");
                        }
                        logger.log(`Using Postgres metadata repository (env: ${nodeEnv})`);
                        return new postgres_metadata_repository_1.PostgresMetadataRepository({ connectionString });
                    }
                    logger.log(`Using in-memory metadata repository (env: ${nodeEnv})`);
                    return new metadata_registry_1.InMemoryMetadataRepository();
                }
            },
            {
                provide: tokens_1.METADATA_EVENT_PUBLISHER,
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const brokers = config.get("KAFKA_BROKERS", { infer: true });
                    if (!brokers) {
                        return new in_memory_event_publisher_1.InMemoryEventPublisher();
                    }
                    const brokerList = brokers.split(",").map((broker) => broker.trim()).filter(Boolean);
                    if (brokerList.length === 0) {
                        return new in_memory_event_publisher_1.InMemoryEventPublisher();
                    }
                    const clientId = config.get("KAFKA_CLIENT_ID", { infer: true }) ?? "metadata-registry";
                    const topic = config.get("KAFKA_METADATA_TOPIC", { infer: true }) ?? "intellispec.metadata.ingest";
                    const saslMechanism = config.get("KAFKA_SASL_MECHANISM", { infer: true });
                    const saslUsername = config.get("KAFKA_SASL_USERNAME", { infer: true });
                    const saslPassword = config.get("KAFKA_SASL_PASSWORD", { infer: true });
                    const saslOptions = (() => {
                        if (!saslMechanism || !saslUsername || !saslPassword) {
                            return undefined;
                        }
                        if (saslMechanism === "plain") {
                            return {
                                mechanism: "plain",
                                username: saslUsername,
                                password: saslPassword
                            };
                        }
                        if (saslMechanism === "scram-sha-256") {
                            return {
                                mechanism: "scram-sha-256",
                                username: saslUsername,
                                password: saslPassword
                            };
                        }
                        if (saslMechanism === "scram-sha-512") {
                            return {
                                mechanism: "scram-sha-512",
                                username: saslUsername,
                                password: saslPassword
                            };
                        }
                        return undefined;
                    })();
                    return new kafka_event_publisher_1.KafkaEventPublisher({
                        clientId,
                        brokers: brokerList,
                        topic,
                        ssl: config.get("KAFKA_SSL", { infer: true }) ?? false,
                        sasl: saslOptions
                    });
                }
            },
            {
                provide: metadata_registry_1.MetadataRegistryService,
                inject: [tokens_1.METADATA_REPOSITORY, tokens_1.METADATA_EVENT_PUBLISHER],
                useFactory: (repository, publisher) => {
                    return new metadata_registry_1.MetadataRegistryService(repository, publisher);
                }
            }
        ],
        exports: [metadata_registry_1.MetadataRegistryService]
    })
], MetadataModule);
//# sourceMappingURL=metadata.module.js.map