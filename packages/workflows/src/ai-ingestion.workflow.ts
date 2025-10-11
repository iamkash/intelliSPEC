import { proxyActivities } from "@temporalio/workflow";

export const AI_INGESTION_TASK_QUEUE = "ai-ingestion";

export interface AiIngestionWorkflowInput {
  requestId: string;
  tenantId: string;
  assetId: string;
  modality: "speech" | "vision" | "document";
  captureTimestamp: string;
  sourceUri: string;
  payloadHex?: string;
  payloadBase64?: string;
  metadata?: Record<string, unknown>;
  labels?: Record<string, string>;
  language?: string;
}

const activities = proxyActivities<{
  ingestArtifact(input: AiIngestionWorkflowInput): Promise<unknown>;
  runBenchmark?(input: { samples: unknown[] }): Promise<unknown>;
}>({
  taskQueue: AI_INGESTION_TASK_QUEUE,
  startToCloseTimeout: "5 minutes"
});

export function buildAiIngestionWorkflowId(input: {
  tenantId: string;
  requestId: string;
  assetId: string;
}): string {
  return ["ai", input.tenantId, input.assetId, input.requestId].join(":");
}

export async function aiIngestionWorkflow(input: AiIngestionWorkflowInput): Promise<unknown> {
  return activities.ingestArtifact(input);
}

type BenchmarkActivity = (input: { samples: unknown[] }) => Promise<unknown>;

export async function aiIngestionBenchmarkWorkflow(input: { samples: unknown[] }): Promise<unknown> {
  const runBenchmark = activities.runBenchmark as BenchmarkActivity | undefined;
  if (!runBenchmark) {
    throw new Error("runBenchmark activity not registered");
  }
  return runBenchmark(input);
}
