import { describe, expect, it } from "vitest";
import { detectAnomalies } from "./anomaly-detector";
import { ScimAuditEvent } from "./schema";

describe("detectAnomalies", () => {
  const baseEvent: ScimAuditEvent = {
    timestamp: new Date().toISOString(),
    realm: "intellispec-dev",
    provider: "workday",
    operation: "sync-complete",
    subject: "user-123",
    status: "success",
    latencyMs: 1200
  };

  it("returns null when no anomalies detected", () => {
    const report = detectAnomalies([baseEvent]);
    expect(report).toBeNull();
  });

  it("flags latency anomalies", () => {
    const events = [
      baseEvent,
      { ...baseEvent, latencyMs: 6000 }
    ];
    const report = detectAnomalies(events);
    expect(report).not.toBeNull();
    expect(report?.highLatencyEvents.length).toBe(1);
  });

  it("flags error anomalies", () => {
    const events = [
      baseEvent,
      { ...baseEvent, status: "error", subject: "user-999" }
    ];
    const report = detectAnomalies(events);
    expect(report).not.toBeNull();
    expect(report?.errorEvents.length).toBe(1);
  });
});
