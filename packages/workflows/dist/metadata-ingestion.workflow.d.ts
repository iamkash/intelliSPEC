export declare const METADATA_INGESTION_TOPIC = "intellispec.metadata.ingest";
export interface MetadataIngestionInput {
    tenantId: string;
    nodeId: string;
    objectKeys: string[];
    correlationId: string;
}
export declare const ingestionSignal: import("@temporalio/workflow").SignalDefinition<[Partial<MetadataIngestionInput>], string>;
export declare function buildMetadataIngestionPayload(input: MetadataIngestionInput): Record<string, unknown>;
export declare function buildMetadataWorkflowId(input: MetadataIngestionInput): string;
export declare function metadataIngestionWorkflow(input: MetadataIngestionInput): Promise<void>;
//# sourceMappingURL=metadata-ingestion.workflow.d.ts.map