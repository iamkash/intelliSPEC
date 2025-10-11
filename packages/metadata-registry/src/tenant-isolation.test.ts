import { describe, expect, it, beforeEach } from "vitest";
import { InMemoryMetadataRepository } from "./repository";
import { MetadataRegistryService, EventPublisher } from "./service";
import { MetadataChangeEvent } from "./domain";

class RecordingPublisher implements EventPublisher {
  events: MetadataChangeEvent[] = [];

  async publish(event: MetadataChangeEvent): Promise<void> {
    this.events.push(event);
  }
}

describe("tenant-isolation", () => {
  let repository: InMemoryMetadataRepository;
  let publisher: RecordingPublisher;
  let service: MetadataRegistryService;

  beforeEach(() => {
    repository = new InMemoryMetadataRepository();
    publisher = new RecordingPublisher();
    service = new MetadataRegistryService(repository, publisher);
  });

  it("keeps metadata nodes scoped to their tenant", async () => {
    const tenantA = "tenant-a";
    const tenantB = "tenant-b";

    const nodeA = await service.registerNode(tenantA, {
      type: "asset",
      name: "Pump A1",
      attributes: {},
      mappings: []
    });

    await service.registerNode(tenantB, {
      type: "asset",
      name: "Pump B1",
      attributes: {},
      mappings: []
    });

    const tenantAResults = await service.listChildren(tenantA);
    const tenantBResults = await service.listChildren(tenantB);

    expect(tenantAResults).toHaveLength(1);
    expect(tenantAResults[0]?.tenantId).toBe(tenantA);
    expect(tenantBResults).toHaveLength(1);
    expect(tenantBResults[0]?.tenantId).toBe(tenantB);

    const crossTenantFetch = await service.findNodeById(tenantA, nodeA.id);
    expect(crossTenantFetch?.tenantId).toBe(tenantA);
    const forbidden = await service.findNodeById(tenantB, nodeA.id);
    expect(forbidden).toBeNull();
  });

  it("emits metadata change events keyed by tenant and node", async () => {
    const tenantId = "tenant-key-test";
    const created = await service.registerNode(tenantId, {
      type: "system",
      name: "System-1",
      attributes: {},
      mappings: []
    });

    const events = publisher.events;
    expect(events).toHaveLength(1);
    const event = events[0];
    expect(event.tenantId).toBe(tenantId);
    expect(event.nodeId).toBe(created.id);
  });
});
