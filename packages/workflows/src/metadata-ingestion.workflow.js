import { proxyActivities, defineSignal, setHandler } from "@temporalio/workflow";
const activities = proxyActivities({
    taskQueue: "metadata-ingestion",
    startToCloseTimeout: "1 minute"
});
export const METADATA_INGESTION_TOPIC = "intellispec.metadata.ingest";
export const ingestionSignal = defineSignal("metadata.ingestion.signal");
export function buildMetadataIngestionPayload(input) {
    return {
        correlationId: input.correlationId,
        nodeId: input.nodeId,
        tenantId: input.tenantId,
        objectKeys: input.objectKeys
    };
}
export function buildMetadataWorkflowId(input) {
    return ["metadata", input.tenantId, input.nodeId, input.correlationId].join(":");
}
export async function metadataIngestionWorkflow(input) {
    let currentState = input;
    setHandler(ingestionSignal, (patch) => {
        currentState = { ...currentState, ...patch };
    });
    await activities.persistAssetObservation({
        tenantId: currentState.tenantId,
        nodeId: currentState.nodeId,
        assets: currentState.objectKeys
    });
    await activities.publishKafkaEvent({
        topic: METADATA_INGESTION_TOPIC,
        payload: buildMetadataIngestionPayload(currentState)
    });
}
