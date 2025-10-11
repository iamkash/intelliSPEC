"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const repository_1 = require("./repository");
const service_1 = require("./service");
const tenantId = "tenant-1";
(0, vitest_1.describe)("MetadataRegistryService", () => {
    (0, vitest_1.it)("creates and updates metadata nodes", async () => {
        const repo = new repository_1.InMemoryMetadataRepository();
        const publisher = { publish: vitest_1.vi.fn().mockResolvedValue(undefined) };
        const service = new service_1.MetadataRegistryService(repo, publisher);
        const created = await service.registerNode(tenantId, {
            type: "asset",
            name: "Separator",
            attributes: { criticality: "high" },
            mappings: []
        });
        (0, vitest_1.expect)(created.id).toBeDefined();
        (0, vitest_1.expect)(created.version).toBe(1);
        (0, vitest_1.expect)(publisher.publish).toHaveBeenCalledTimes(1);
        const updated = await service.updateNode(tenantId, created.id, {
            attributes: { criticality: "medium" }
        });
        (0, vitest_1.expect)(updated.version).toBe(2);
        (0, vitest_1.expect)(updated.attributes).toMatchObject({ criticality: "medium" });
        (0, vitest_1.expect)(publisher.publish).toHaveBeenCalledTimes(2);
    });
    (0, vitest_1.it)("deletes metadata nodes and retrieves children", async () => {
        const repo = new repository_1.InMemoryMetadataRepository();
        const publisher = { publish: vitest_1.vi.fn().mockResolvedValue(undefined) };
        const service = new service_1.MetadataRegistryService(repo, publisher);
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
        (0, vitest_1.expect)(children.map((node) => node.id)).toContain(child.id);
        await service.removeNode(tenantId, child.id);
        const removed = await service.findNodeById(tenantId, child.id);
        (0, vitest_1.expect)(removed).toBeNull();
    });
    (0, vitest_1.it)("registers metadata schemas with generated identifiers", async () => {
        const repo = new repository_1.InMemoryMetadataRepository();
        const publisher = { publish: vitest_1.vi.fn().mockResolvedValue(undefined) };
        const service = new service_1.MetadataRegistryService(repo, publisher);
        vitest_1.vi.useFakeTimers();
        vitest_1.vi.setSystemTime(new Date("2024-02-01T00:00:00Z"));
        try {
            const schema = await service.registerSchema({
                type: "asset",
                version: "1.0.0",
                jsonSchema: {
                    title: "Asset",
                    description: "Asset schema"
                }
            });
            (0, vitest_1.expect)(schema.id).toBeDefined();
            const stored = await service.getSchema("asset", "1.0.0");
            (0, vitest_1.expect)(stored?.jsonSchema).toMatchObject({ title: "Asset" });
        }
        finally {
            vitest_1.vi.useRealTimers();
        }
    });
    (0, vitest_1.it)("maps competitor hierarchies to canonical metadata", async () => {
        const repo = new repository_1.InMemoryMetadataRepository();
        const publisher = { publish: vitest_1.vi.fn().mockResolvedValue(undefined) };
        const service = new service_1.MetadataRegistryService(repo, publisher);
        vitest_1.vi.useFakeTimers();
        vitest_1.vi.setSystemTime(new Date("2024-03-15T12:00:00Z"));
        try {
            const result = await service.mapCompetitorHierarchy({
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
            }, "asset");
            (0, vitest_1.expect)(result.vendor).toBe("pcms");
            (0, vitest_1.expect)(result.canonicalPath.map((entry) => entry.targetType)).toContain("asset");
            (0, vitest_1.expect)(result.normalizedAttributes.vendorKey).toBe("pcms");
            (0, vitest_1.expect)(result.normalizedAttributes.sourceHierarchy).toHaveLength(6);
            (0, vitest_1.expect)(result.normalizedAttributes.corrosionCircuit).toBe("Circuit 33");
            (0, vitest_1.expect)(result.normalizedAttributes.mappedAt).toBe("2024-03-15T12:00:00.000Z");
        }
        finally {
            vitest_1.vi.useRealTimers();
        }
    });
});
