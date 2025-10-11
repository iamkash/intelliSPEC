import { Logger, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import {
  EventPublisher,
  InMemoryMetadataRepository,
  MetadataRegistryService as CoreMetadataService,
  MetadataRepository
} from "@intellispec/metadata-registry";
import { MetadataController } from "../routes/metadata.controller";
import { HealthController } from "../routes/health.controller";
import { MetricsController } from "../routes/metrics.controller";
import { MappingsController } from "../routes/mappings.controller";
import { MetadataSchemaController } from "../routes/schema.controller";
import { METADATA_EVENT_PUBLISHER, METADATA_REPOSITORY } from "./tokens";
import { PostgresMetadataRepository } from "../providers/postgres-metadata.repository";
import { KafkaEventPublisher } from "../providers/kafka-event-publisher";
import { InMemoryEventPublisher } from "../providers/in-memory-event-publisher";

@Module({
  imports: [ConfigModule],
  controllers: [MetadataController, HealthController, MetricsController, MappingsController, MetadataSchemaController],
  providers: [
    {
      provide: METADATA_REPOSITORY,
      inject: [ConfigService],
      useFactory: (config: ConfigService): MetadataRepository => {
        const logger = new Logger("MetadataRepositoryFactory");
        const configuredDriver = config.get<string>("METADATA_REPOSITORY_DRIVER", { infer: true });
        const nodeEnv = (config.get<string>("NODE_ENV", { infer: true }) ?? process.env.NODE_ENV ?? "development").toLowerCase();
        const defaultDriver = nodeEnv === "development" ? "memory" : "postgres";
        const driver = configuredDriver ?? defaultDriver;

        if (driver === "postgres") {
          const connectionString = config.get<string>("DATABASE_URL", { infer: true }) ?? process.env.DATABASE_URL;
          if (!connectionString) {
            throw new Error("DATABASE_URL is required when using the Postgres metadata repository");
          }

          logger.log(`Using Postgres metadata repository (env: ${nodeEnv})`);
          return new PostgresMetadataRepository({ connectionString });
        }

        logger.log(`Using in-memory metadata repository (env: ${nodeEnv})`);
        return new InMemoryMetadataRepository();
      }
    },
    {
      provide: METADATA_EVENT_PUBLISHER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): EventPublisher => {
        const brokers = config.get<string>("KAFKA_BROKERS", { infer: true });
        if (!brokers) {
          return new InMemoryEventPublisher();
        }

        const brokerList = brokers.split(",").map((broker) => broker.trim()).filter(Boolean);
        if (brokerList.length === 0) {
          return new InMemoryEventPublisher();
        }

        const clientId = config.get<string>("KAFKA_CLIENT_ID", { infer: true }) ?? "metadata-registry";
        const topic = config.get<string>("KAFKA_METADATA_TOPIC", { infer: true }) ?? "intellispec.metadata.ingest";

        const saslMechanism = config.get<string>("KAFKA_SASL_MECHANISM", { infer: true });
        const saslUsername = config.get<string>("KAFKA_SASL_USERNAME", { infer: true });
        const saslPassword = config.get<string>("KAFKA_SASL_PASSWORD", { infer: true });

        const saslOptions = (() => {
          if (!saslMechanism || !saslUsername || !saslPassword) {
            return undefined;
          }

          if (saslMechanism === "plain") {
            return {
              mechanism: "plain" as const,
              username: saslUsername,
              password: saslPassword
            };
          }

          if (saslMechanism === "scram-sha-256") {
            return {
              mechanism: "scram-sha-256" as const,
              username: saslUsername,
              password: saslPassword
            };
          }

          if (saslMechanism === "scram-sha-512") {
            return {
              mechanism: "scram-sha-512" as const,
              username: saslUsername,
              password: saslPassword
            };
          }

          return undefined;
        })();

        return new KafkaEventPublisher({
          clientId,
          brokers: brokerList,
          topic,
          ssl: config.get<boolean>("KAFKA_SSL", { infer: true }) ?? false,
          sasl: saslOptions
        });
      }
    },
    {
      provide: CoreMetadataService,
      inject: [METADATA_REPOSITORY, METADATA_EVENT_PUBLISHER],
      useFactory: (repository: MetadataRepository, publisher: EventPublisher) => {
        return new CoreMetadataService(repository, publisher);
      }
    }
  ],
  exports: [CoreMetadataService]
})
export class MetadataModule {}
