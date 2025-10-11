import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MetadataRegistryService, MetadataChangeEvent } from "@intellispec/metadata-registry";
import { PostgresMetadataRepository } from "../../src/providers/postgres-metadata.repository";
import { KafkaEventPublisher } from "../../src/providers/kafka-event-publisher";
import { PostgreSqlContainer, StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { KafkaContainer, StartedKafkaContainer } from "@testcontainers/kafka";
import { Kafka, Consumer } from "kafkajs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Pool } from "pg";

const shouldRun = process.env.RUN_INTEGRATION_TESTS === "true";

const describeFn = shouldRun ? describe : describe.skip;

describeFn("Metadata registry integration", () => {
  let pgContainer: StartedPostgreSqlContainer;
  let kafkaContainer: StartedKafkaContainer;
  let repository: PostgresMetadataRepository;
  let publisher: KafkaEventPublisher;
  let service: MetadataRegistryService;
  let kafka: Kafka;
  let consumer: Consumer;
  let consumerPromise: Promise<void> | undefined;
  const received: MetadataChangeEvent[] = [];
  const topic = "intellispec.metadata.ingest.integration";

  beforeAll(async () => {
    pgContainer = await new PostgreSqlContainer().start();
    kafkaContainer = await new KafkaContainer().start();

    const connectionString = pgContainer.getConnectionUri();
    await runMigrations(connectionString);

    repository = new PostgresMetadataRepository({ connectionString });
    publisher = new KafkaEventPublisher({
      clientId: "metadata-registry-tests",
      brokers: [kafkaContainer.getBootstrapServers()],
      topic
    });
    service = new MetadataRegistryService(repository, publisher);

    kafka = new Kafka({ clientId: "metadata-registry-test-consumer", brokers: [kafkaContainer.getBootstrapServers()] });
    consumer = kafka.consumer({ groupId: `metadata-registry-tests-${Date.now()}` });
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: true });
    consumerPromise = consumer.run({
      eachMessage: async ({ message }) => {
        if (message.value) {
          received.push(JSON.parse(message.value.toString()) as MetadataChangeEvent);
        }
      }
    });
  }, 120_000);

  afterAll(async () => {
    if (!shouldRun) {
      return;
    }

    await consumer.stop().catch(() => undefined);
    if (consumerPromise) {
      await consumerPromise.catch(() => undefined);
    }
    await consumer.disconnect().catch(() => undefined);
    await publisher.onModuleDestroy();
    await repository.onModuleDestroy();
    await kafkaContainer.stop();
    await pgContainer.stop();
  }, 120_000);

  it("persists metadata nodes and emits change events", async () => {
    const created = await service.registerNode("tenant-int", {
      type: "asset",
      name: "Integration Pump",
      attributes: { criticality: "medium" },
      mappings: []
    });

    const fetched = await service.findNodeById("tenant-int", created.id);
    expect(fetched?.name).toBe("Integration Pump");

    await waitFor(() => received.length > 0, 15_000);
    expect(received[0]).toMatchObject({
      tenantId: "tenant-int",
      nodeId: created.id,
      operation: "created"
    });
  });
});

async function runMigrations(connectionString: string): Promise<void> {
  const sqlPath = join(process.cwd(), "apps", "metadata-registry-service", "migrations", "001_init.sql");
  const sql = await readFile(sqlPath, "utf-8");
  const pool = new Pool({ connectionString });
  await pool.query(sql);
  await pool.end();
}

async function waitFor(predicate: () => boolean, timeoutMs: number, intervalMs = 250): Promise<void> {
  const started = Date.now();
  // eslint-disable-next-line no-constant-condition
  while (true) {
    if (predicate()) {
      return;
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error("Timed out waiting for condition");
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}
