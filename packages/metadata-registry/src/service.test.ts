import { describe, expect, it, vi } from "vitest";
import { InMemoryMetadataRepository } from "./repository";
import { MetadataRegistryService } from "./service";

const tenantId = "tenant-1";

describe("MetadataRegistryService", () => {
  it("creates and updates metadata nodes", async () => {
    const repo = new InMemoryMetadataRepository();
    const publisher = { publish: vi.fn().mockResolvedValue(undefined) };
    const service = new MetadataRegistryService(repo, publisher);

    const created = await service.registerNode(tenantId, {
      type: "asset",
      name: "Separator",
      attributes: { criticality: "high" },
      mappings: []
    });

    expect(created.id).toBeDefined();
    expect(created.version).toBe(1);
    expect(publisher.publish).toHaveBeenCalledTimes(1);

    const updated = await service.updateNode(tenantId, created.id, {
      attributes: { criticality: "medium" }
    });

    expect(updated.version).toBe(2);
    expect(updated.attributes).toMatchObject({ criticality: "medium" });
    expect(publisher.publish).toHaveBeenCalledTimes(2);
  });

  it("deletes metadata nodes and retrieves children", async () => {
    const repo = new InMemoryMetadataRepository();
    const publisher = { publish: vi.fn().mockResolvedValue(undefined) };
    const service = new MetadataRegistryService(repo, publisher);

    const first = await service.registerNode(tenantId, {
      type: "facility",
      name: "Refinery",
      attributes: {},
      mappings: []
    });

    const child = await service.registerNode(tenantId, {
      type: "asset",
      name: "Pump-101",
      parentId: first.id,
      attributes: {},
      mappings: []
    });

    const children = await service.listChildren(tenantId, first.id);
    expect(children.map((node) => node.id)).toContain(child.id);

    await service.removeNode(tenantId, child.id);
    const removed = await service.findNodeById(tenantId, child.id);
    expect(removed).toBeNull();
  });

  it("registers metadata schemas with generated identifiers", async () => {
    const repo = new InMemoryMetadataRepository();
    const publisher = { publish: vi.fn().mockResolvedValue(undefined) };
    const service = new MetadataRegistryService(repo, publisher);

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-02-01T00:00:00Z"));

    try {
      const schema = await service.registerSchema({
        type: "asset",
        version: "1.0.0",
        jsonSchema: {
          title: "Asset",
          description: "Asset schema"
        }
      });

      expect(schema.id).toBeDefined();
      const stored = await service.getSchema("asset", "1.0.0");
      expect(stored?.jsonSchema).toMatchObject({ title: "Asset" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("maps competitor hierarchies to canonical metadata", async () => {
    const repo = new InMemoryMetadataRepository();
    const publisher = { publish: vi.fn().mockResolvedValue(undefined) };
    const service = new MetadataRegistryService(repo, publisher);

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-03-15T12:00:00Z"));

    try {
      const result = await service.mapCompetitorHierarchy(
        {
          vendor: "PCMS",
          hierarchyPath: [
            "Business Unit",
            "Facility A",
            "Unit 12",
            "System 7",
            "Circuit 33",
            "Component-9"
          ],
          attributes: {
            corrosionRate: "medium"
          }
        },
        "asset"
      );

      expect(result.vendor).toBe("pcms");
      expect(result.canonicalPath.map((entry) => entry.targetType)).toContain("asset");
      expect(result.normalizedAttributes.vendorKey).toBe("pcms");
      expect(result.normalizedAttributes.sourceHierarchy).toHaveLength(6);
      expect(result.normalizedAttributes.corrosionCircuit).toBe("Circuit 33");
      expect(result.normalizedAttributes.mappedAt).toBe("2024-03-15T12:00:00.000Z");
    } finally {
      vi.useRealTimers();
    }
  });
});
