"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const repository_1 = require("./repository");
const service_1 = require("./service");
class RecordingPublisher {
    constructor() {
        this.events = [];
    }
    async publish(event) {
        this.events.push(event);
    }
}
(0, vitest_1.describe)("tenant-isolation", () => {
    let repository;
    let publisher;
    let service;
    (0, vitest_1.beforeEach)(() => {
        repository = new repository_1.InMemoryMetadataRepository();
        publisher = new RecordingPublisher();
        service = new service_1.MetadataRegistryService(repository, publisher);
    });
    (0, vitest_1.it)("keeps metadata nodes scoped to their tenant", async () => {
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
        (0, vitest_1.expect)(tenantAResults).toHaveLength(1);
        (0, vitest_1.expect)(tenantAResults[0]?.tenantId).toBe(tenantA);
        (0, vitest_1.expect)(tenantBResults).toHaveLength(1);
        (0, vitest_1.expect)(tenantBResults[0]?.tenantId).toBe(tenantB);
        const crossTenantFetch = await service.findNodeById(tenantA, nodeA.id);
        (0, vitest_1.expect)(crossTenantFetch?.tenantId).toBe(tenantA);
        const forbidden = await service.findNodeById(tenantB, nodeA.id);
        (0, vitest_1.expect)(forbidden).toBeNull();
    });
    (0, vitest_1.it)("emits metadata change events keyed by tenant and node", async () => {
        const tenantId = "tenant-key-test";
        const created = await service.registerNode(tenantId, {
            type: "system",
            name: "System-1",
            attributes: {},
            mappings: []
        });
        const events = publisher.events;
        (0, vitest_1.expect)(events).toHaveLength(1);
        const event = events[0];
        (0, vitest_1.expect)(event.tenantId).toBe(tenantId);
        (0, vitest_1.expect)(event.nodeId).toBe(created.id);
    });
});
