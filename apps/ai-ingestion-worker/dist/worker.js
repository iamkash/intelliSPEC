import { NativeConnection, Worker } from "@temporalio/worker";
import { createRequire } from "node:module";
import { createAiIngestionActivities } from "./activities";
import { loadActivitiesConfig } from "./config";
const require = createRequire(import.meta.url);
async function run() {
    const temporalAddress = process.env.TEMPORAL_ADDRESS ?? "localhost:7233";
    const temporalNamespace = process.env.TEMPORAL_NAMESPACE ?? "default";
    const taskQueue = process.env.AI_INGESTION_TASK_QUEUE ?? "ai-ingestion";
    const activitiesConfig = loadActivitiesConfig();
    const activities = createAiIngestionActivities(activitiesConfig);
    const connection = await NativeConnection.connect({ address: temporalAddress });
    const worker = await Worker.create({
        connection,
        namespace: temporalNamespace,
        taskQueue,
        workflowsPath: require.resolve("@intellispec/workflows/dist/ai-ingestion.workflow.js"),
        activities,
        identity: `ai-ingestion-worker-${process.pid}`,
        maxConcurrentWorkflowTaskExecutions: 20
    });
    const shutdown = async () => {
        await worker.shutdown();
        await connection.close();
    };
    for (const signal of ["SIGINT", "SIGTERM"]) {
        process.on(signal, async () => {
            console.log(`Received ${signal}; shutting down AI ingestion worker`); // eslint-disable-line no-console
            await shutdown();
            process.exit(0);
        });
    }
    await worker.run();
}
run().catch((error) => {
    console.error("AI ingestion worker failed", error); // eslint-disable-line no-console
    process.exit(1);
});
