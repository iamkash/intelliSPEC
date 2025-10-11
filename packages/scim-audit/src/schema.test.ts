import { describe, expect, it } from "vitest";
import { scimAuditEventSchema } from "./schema";

describe("scimAuditEventSchema", () => {
  it("accepts provisioning events", () => {
    const event = scimAuditEventSchema.parse({
      timestamp: new Date("2024-03-20T12:00:00Z").toISOString(),
      realm: "intellispec-dev",
      provider: "workday",
      operation: "realm-import",
      subject: "intellispec-dev",
      status: "success",
      latencyMs: 1200,
      metadata: {
        command: ["./kcadm.sh", "create", "realms"],
        idempotencyKey: "incident-123",
        dryRun: false
      }
    });

    expect(event.operation).toBe("realm-import");
  });

  it("accepts deprovisioning lifecycle events", () => {
    const event = scimAuditEventSchema.parse({
      timestamp: new Date("2024-03-20T12:05:00Z").toISOString(),
      realm: "intellispec-dev",
      provider: "okta",
      operation: "soft-delete",
      subject: "user-123",
      status: "warning",
      latencyMs: 4500,
      metadata: {
        retentionDays: 30
      }
    });

    expect(event.operation).toBe("soft-delete");
  });

  it("rejects malformed events", () => {
    expect(() =>
      scimAuditEventSchema.parse({
        timestamp: "not-a-date",
        realm: "intellispec-dev",
        provider: "workday",
        operation: "realm-import",
        subject: "intellispec-dev",
        status: "success",
        latencyMs: 1000
      })
    ).toThrow();
  });
});
