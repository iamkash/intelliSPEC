import { Worker, NativeConnection } from "@temporalio/worker";
import { createRequire } from "node:module";
import { createMetadataActivities } from "./activities";
const require = createRequire(import.meta.url);
async function run() {
    const temporalAddress = process.env.TEMPORAL_ADDRESS ?? "localhost:7233";
    const namespace = process.env.TEMPORAL_NAMESPACE ?? "default";
    const taskQueue = process.env.TEMPORAL_TASK_QUEUE ?? "metadata-ingestion";
    const metadataServiceUrl = process.env.METADATA_SERVICE_URL ?? "http://localhost:5001";
    const kafkaBrokers = process.env.KAFKA_BROKERS?.split(",").map((broker) => broker.trim()).filter(Boolean) ?? [];
    const allowedSaslMechanisms = [
        "plain",
        "scram-sha-256",
        "scram-sha-512"
    ];
    const saslMechanism = allowedSaslMechanisms.find((mechanism) => mechanism === process.env.KAFKA_SASL_MECHANISM);
    const kafkaConfig = kafkaBrokers.length > 0
        ? {
            clientId: process.env.KAFKA_CLIENT_ID ?? "metadata-worker",
            brokers: kafkaBrokers,
            topic: process.env.KAFKA_METADATA_TOPIC ?? "intellispec.metadata.ingest",
            ssl: process.env.KAFKA_SSL === "true",
            sasl: process.env.KAFKA_SASL_USERNAME && process.env.KAFKA_SASL_PASSWORD && saslMechanism
                ? {
                    mechanism: saslMechanism,
                    username: process.env.KAFKA_SASL_USERNAME,
                    password: process.env.KAFKA_SASL_PASSWORD
                }
                : undefined
        }
        : undefined;
    const { activities, shutdown } = createMetadataActivities({
        metadataServiceUrl,
        kafka: kafkaConfig
    });
    const connection = await NativeConnection.connect({ address: temporalAddress });
    const worker = await Worker.create({
        connection,
        namespace,
        taskQueue,
        workflowsPath: require.resolve("@intellispec/workflows/dist/metadata-ingestion.workflow.js"),
        activities,
        identity: `metadata-worker-${process.pid}`,
        maxConcurrentWorkflowTaskExecutions: 40
    });
    const shutdownWorker = async () => {
        await worker.shutdown();
        await shutdown();
        await connection.close();
    };
    const signals = ["SIGINT", "SIGTERM"];
    signals.forEach((signal) => {
        process.on(signal, async () => {
            // eslint-disable-next-line no-console
            console.log(`Received ${signal}; shutting down Temporal worker`);
            await shutdownWorker();
            process.exit(0);
        });
    });
    await worker.run();
}
run().catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Temporal worker failed", error);
    process.exit(1);
});
