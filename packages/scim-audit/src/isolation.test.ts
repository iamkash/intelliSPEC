import { describe, expect, it } from "vitest";
import { scimAuditEventSchema } from "./schema";

describe("isolation", () => {
  it("rejects events that mix realms in the same key", () => {
    expect(() => scimAuditEventSchema.parse({
      timestamp: new Date().toISOString(),
      realm: "tenant-a",
      provider: "workday",
      operation: "realm-sync",
      subject: "tenant-a",
      status: "success",
      latencyMs: 1200,
      metadata: {
        kafkaKey: "tenant-b:user-123"
      }
    })).toThrow(/realm prefix/);
  });

  it("accepts events with tenant-prefixed keys", () => {
    const valid = scimAuditEventSchema.parse({
      timestamp: new Date().toISOString(),
      realm: "tenant-a",
      provider: "workday",
      operation: "realm-sync",
      subject: "tenant-a",
      status: "success",
      latencyMs: 1200,
      metadata: {
        kafkaKey: "tenant-a:user-123"
      }
    });

    expect(valid.metadata?.kafkaKey).toBe("tenant-a:user-123");
  });
});
