import { describe, expect, it } from "vitest";
import { z } from "zod";
import { InMemoryMetadataRepository } from "./repository";
import { MetadataRegistryService, EventPublisher } from "./service";
import { MetadataChangeEvent } from "./domain";

const changeEventSchema = z.object({
  tenantId: z.string(),
  nodeId: z.string(),
  type: z.enum(["facility", "unit", "system", "asset", "circuit", "measurement"]),
  operation: z.enum(["created", "updated", "deleted"]),
  correlationId: z.string().uuid(),
  timestamp: z.string().refine((val) => !Number.isNaN(Date.parse(val)))
});

class RecordingPublisher implements EventPublisher {
  events: MetadataChangeEvent[] = [];
  async publish(event: MetadataChangeEvent): Promise<void> {
    this.events.push(event);
  }
}

describe("kafka-contracts", () => {
  it("emits metadata change events matching the contract", async () => {
    const repository = new InMemoryMetadataRepository();
    const publisher = new RecordingPublisher();
    const service = new MetadataRegistryService(repository, publisher);

    await service.registerNode("tenant-contract", {
      type: "asset",
      name: "Compressor",
      attributes: {},
      mappings: []
    });

    const event = publisher.events.at(0);
    expect(event).toBeDefined();
    expect(changeEventSchema.parse(event)).toBeTruthy();
  });
});
