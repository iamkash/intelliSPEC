import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAiIngestionActivities } from "./activities";
import { invokePythonModule } from "./python-runner";
vi.mock("./python-runner", () => ({
    invokePythonModule: vi.fn(async () => ({ status: "succeeded" })),
}));
const baseConfig = {
    ingestionConfig: { storage: { kind: "memory", bucket: "unused", prefix: "demo" } },
    pythonExecutable: "python3",
    serviceDir: ".",
    featureFlags: {},
    guardrails: {
        allowedModalities: ["speech", "vision", "document"],
        allowedLanguages: ["en"],
        blockedLabels: [],
        maxPayloadBytes: 2048,
        escalationRiskScore: 0.7,
        requireSourceSignature: false,
    },
};
const baseRequest = {
    requestId: "req-1",
    tenantId: "tenant-1",
    assetId: "asset-1",
    modality: "speech",
    captureTimestamp: new Date().toISOString(),
    sourceUri: "file:///tmp/demo.wav",
    payloadHex: "616263",
    metadata: {},
    labels: {},
};
describe("createAiIngestionActivities", () => {
    const mockedInvoke = vi.mocked(invokePythonModule);
    beforeEach(() => {
        mockedInvoke.mockClear();
    });
    it("routes approved requests through python ingestion", async () => {
        const activities = createAiIngestionActivities(baseConfig);
        const result = await activities.ingestArtifact(baseRequest);
        expect(mockedInvoke).toHaveBeenCalledOnce();
        expect(result.status).toBe("succeeded");
    });
    it("returns escalation result when guardrail triggers", async () => {
        const activities = createAiIngestionActivities({
            ...baseConfig,
            guardrails: {
                ...baseConfig.guardrails,
                requireSourceSignature: true,
            },
        });
        const result = await activities.ingestArtifact(baseRequest);
        expect(mockedInvoke).not.toHaveBeenCalled();
        expect(result.status).toBe("escalated");
        const warnings = Array.isArray(result.warnings) ? result.warnings : [];
        expect(warnings.length).toBeGreaterThanOrEqual(1);
    });
});
