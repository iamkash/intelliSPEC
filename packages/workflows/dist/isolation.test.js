import { describe, expect, it } from "vitest";
import { buildMetadataIngestionPayload, METADATA_INGESTION_TOPIC } from "./metadata-ingestion.workflow";
describe("isolation", () => {
    it("produces tenant-prefixed payloads for Kafka emission", () => {
        const input = {
            tenantId: "tenant-xyz",
            nodeId: "node-123",
            objectKeys: ["key-1", "key-2"],
            correlationId: "corr-1"
        };
        const payload = buildMetadataIngestionPayload(input);
        expect(payload.tenantId).toBe(input.tenantId);
        expect(payload.nodeId).toBe(input.nodeId);
        expect(payload.objectKeys).toEqual(input.objectKeys);
        expect(METADATA_INGESTION_TOPIC).toBe("intellispec.metadata.ingest");
    });
});
