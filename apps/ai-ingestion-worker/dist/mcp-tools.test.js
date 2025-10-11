import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadSandboxTools } from "./mcp-tools";
const sampleOutcome = {
    request: {
        requestId: "req-123",
        tenantId: "tenant",
        assetId: "asset",
        modality: "speech",
        captureTimestamp: new Date().toISOString(),
        sourceUri: "file:///tmp/demo",
        metadata: {},
        labels: {}
    },
    warnings: ["stub"],
    decision: "escalate",
    riskScore: 0.9
};
describe("loadSandboxTools", () => {
    const originalEnv = { ...process.env };
    afterEach(() => {
        process.env = { ...originalEnv };
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });
    it("returns empty array when no config specified", () => {
        delete process.env.AI_INGESTION_TOOL_CONFIG;
        expect(loadSandboxTools()).toHaveLength(0);
    });
    it("loads tools from config and invokes endpoint", async () => {
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-tools-"));
        const configPath = path.join(tmpDir, "tools.json");
        fs.writeFileSync(configPath, JSON.stringify([
            {
                name: "create_ticket",
                description: "Escalate to ticketing system",
                endpoint: "https://example.com/hooks/tickets",
                method: "POST",
                includeGuardrails: true
            }
        ]));
        process.env.AI_INGESTION_TOOL_CONFIG = configPath;
        const fetchMock = vi.fn(async () => ({
            ok: true,
            json: async () => ({ status: "created" }),
            headers: { get: (key) => (key === "content-type" ? "application/json" : null) },
            text: async () => "created"
        }));
        vi.stubGlobal("fetch", fetchMock);
        const tools = loadSandboxTools();
        expect(tools).toHaveLength(1);
        const result = await tools[0].invoke({ guardrails: sampleOutcome, payload: { additional: true } });
        expect(fetchMock).toHaveBeenCalledWith("https://example.com/hooks/tickets", expect.objectContaining({
            method: "POST",
            headers: expect.objectContaining({ "content-type": "application/json" })
        }));
        expect(result).toEqual({ status: "created" });
    });
});
