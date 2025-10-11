import { describe, expect, it } from "vitest";
import { buildGuardrailRunnable } from "./guardrails";
const baseRequest = {
    requestId: "req-1",
    tenantId: "tenant-a",
    assetId: "asset-1",
    modality: "speech",
    captureTimestamp: new Date().toISOString(),
    sourceUri: "file:///tmp/demo.wav",
    metadata: {},
    labels: {},
};
describe("AI guardrails", () => {
    it("allows requests within policy", async () => {
        const guardrail = buildGuardrailRunnable({
            allowedModalities: ["speech", "vision", "document"],
            allowedLanguages: ["en"],
            blockedLabels: ["restricted"],
            maxPayloadBytes: 1024,
            escalationRiskScore: 0.7,
            requireSourceSignature: true,
            maxMetadataKeys: 5,
        });
        const outcome = await guardrail.invoke({
            ...baseRequest,
            payloadHex: "616263",
            metadata: { sourceSignature: "sig", inspector: "alpha" },
            labels: { facility: "demo" },
            language: "en",
        });
        expect(outcome.decision).toBe("allow");
        expect(outcome.warnings).toHaveLength(0);
    });
    it("escalates when modality is blocked", async () => {
        const guardrail = buildGuardrailRunnable({
            allowedModalities: ["speech"],
            allowedLanguages: ["en"],
            blockedLabels: [],
            maxPayloadBytes: 1024,
            escalationRiskScore: 0.7,
            requireSourceSignature: false,
        });
        const outcome = await guardrail.invoke({
            ...baseRequest,
            modality: "vision",
            payloadHex: "616263",
        });
        expect(outcome.decision).toBe("escalate");
        expect(outcome.warnings[0]).toContain("Modality");
    });
    it("escalates when payload exceeds limit", async () => {
        const guardrail = buildGuardrailRunnable({
            allowedModalities: ["speech", "vision", "document"],
            allowedLanguages: ["en"],
            blockedLabels: [],
            maxPayloadBytes: 32,
            escalationRiskScore: 0.7,
            requireSourceSignature: false,
        });
        const largePayload = "a".repeat(3000);
        const outcome = await guardrail.invoke({
            ...baseRequest,
            payloadHex: largePayload,
            metadata: { sourceSignature: "sig" },
        });
        expect(outcome.decision).toBe("escalate");
        expect(outcome.warnings.some((warning) => warning.includes("Payload"))).toBe(true);
    });
    it("escalates when blocked label is present", async () => {
        const guardrail = buildGuardrailRunnable({
            allowedModalities: ["speech", "vision", "document"],
            allowedLanguages: ["en"],
            blockedLabels: ["restricted"],
            maxPayloadBytes: 1024,
            escalationRiskScore: 0.7,
            requireSourceSignature: true,
        });
        const outcome = await guardrail.invoke({
            ...baseRequest,
            payloadHex: "616263",
            metadata: { sourceSignature: "sig" },
            labels: { restricted: "true" },
        });
        expect(outcome.decision).toBe("escalate");
        expect(outcome.warnings[0]).toContain("Blocked labels");
    });
});
