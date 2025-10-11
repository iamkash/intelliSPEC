import { proxyActivities } from "@temporalio/workflow";
export const AI_INGESTION_TASK_QUEUE = "ai-ingestion";
const activities = proxyActivities({
    taskQueue: AI_INGESTION_TASK_QUEUE,
    startToCloseTimeout: "5 minutes"
});
export function buildAiIngestionWorkflowId(input) {
    return ["ai", input.tenantId, input.assetId, input.requestId].join(":");
}
export async function aiIngestionWorkflow(input) {
    return activities.ingestArtifact(input);
}
export async function aiIngestionBenchmarkWorkflow(input) {
    const runBenchmark = activities.runBenchmark;
    if (!runBenchmark) {
        throw new Error("runBenchmark activity not registered");
    }
    return runBenchmark(input);
}
