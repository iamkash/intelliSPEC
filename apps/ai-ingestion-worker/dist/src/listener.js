import { Connection, WorkflowClient } from "@temporalio/client";
import { Kafka } from "kafkajs";
import { aiIngestionWorkflow, buildAiIngestionWorkflowId } from "@intellispec/workflows";
import { loadListenerConfig } from "./config";
import { AiIngestionRequestSchema } from "./types";
async function run() {
    const config = loadListenerConfig();
    const kafka = new Kafka({
        clientId: "ai-ingestion-listener",
        brokers: config.brokers,
    });
    const consumer = kafka.consumer({ groupId: config.groupId });
    await consumer.subscribe({ topic: config.topic, fromBeginning: false });
    const connection = await Connection.connect({ address: config.temporalAddress });
    const client = new WorkflowClient({ connection, namespace: config.temporalNamespace });
    await consumer.run({
        eachMessage: async ({ message }) => {
            if (!message.value) {
                return;
            }
            let parsedPayload;
            try {
                parsedPayload = JSON.parse(message.value.toString());
            }
            catch (error) {
                console.error("Failed to parse ingestion message", error); // eslint-disable-line no-console
                return;
            }
            let request;
            try {
                request = AiIngestionRequestSchema.parse(parsedPayload);
            }
            catch (error) {
                console.error("Invalid ingestion request", error); // eslint-disable-line no-console
                return;
            }
            const workflowId = buildAiIngestionWorkflowId({
                tenantId: request.tenantId,
                requestId: request.requestId,
                assetId: request.assetId,
            });
            try {
                await client.start(aiIngestionWorkflow, {
                    args: [request],
                    workflowId,
                    taskQueue: config.taskQueue,
                });
            }
            catch (error) {
                if (error?.message?.includes("Workflow execution already started")) {
                    return;
                }
                console.error("Failed to start AI ingestion workflow", error); // eslint-disable-line no-console
            }
        },
    });
}
run().catch((error) => {
    console.error("AI ingestion listener failed", error); // eslint-disable-line no-console
    process.exit(1);
});
