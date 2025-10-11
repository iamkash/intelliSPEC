import { proxyActivities, defineSignal, setHandler } from "@temporalio/workflow";

const activities = proxyActivities<{
  persistAssetObservation(input: {
    tenantId: string;
    nodeId: string;
    assets: string[];
  }): Promise<void>;
  publishKafkaEvent(input: {
    topic: string;
    payload: Record<string, unknown>;
  }): Promise<void>;
}>({
  taskQueue: "metadata-ingestion",
  startToCloseTimeout: "1 minute"
});

export const METADATA_INGESTION_TOPIC = "intellispec.metadata.ingest";

export interface MetadataIngestionInput {
  tenantId: string;
  nodeId: string;
  objectKeys: string[];
  correlationId: string;
}

export const ingestionSignal = defineSignal<[Partial<MetadataIngestionInput>]>("metadata.ingestion.signal");

export function buildMetadataIngestionPayload(input: MetadataIngestionInput): Record<string, unknown> {
  return {
    correlationId: input.correlationId,
    nodeId: input.nodeId,
    tenantId: input.tenantId,
    objectKeys: input.objectKeys
  };
}

export function buildMetadataWorkflowId(input: MetadataIngestionInput): string {
  return ["metadata", input.tenantId, input.nodeId, input.correlationId].join(":");
}

export async function metadataIngestionWorkflow(input: MetadataIngestionInput): Promise<void> {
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
