export declare const AI_INGESTION_TASK_QUEUE = "ai-ingestion";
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
export declare function buildAiIngestionWorkflowId(input: {
    tenantId: string;
    requestId: string;
    assetId: string;
}): string;
export declare function aiIngestionWorkflow(input: AiIngestionWorkflowInput): Promise<unknown>;
export declare function aiIngestionBenchmarkWorkflow(input: {
    samples: unknown[];
}): Promise<unknown>;
//# sourceMappingURL=ai-ingestion.workflow.d.ts.map