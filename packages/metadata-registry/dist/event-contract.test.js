"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const zod_1 = require("zod");
const repository_1 = require("./repository");
const service_1 = require("./service");
const changeEventSchema = zod_1.z.object({
    tenantId: zod_1.z.string(),
    nodeId: zod_1.z.string(),
    type: zod_1.z.enum(["facility", "unit", "system", "asset", "circuit", "measurement"]),
    operation: zod_1.z.enum(["created", "updated", "deleted"]),
    correlationId: zod_1.z.string().uuid(),
    timestamp: zod_1.z.string().refine((val) => !Number.isNaN(Date.parse(val)))
});
class RecordingPublisher {
    constructor() {
        this.events = [];
    }
    async publish(event) {
        this.events.push(event);
    }
}
(0, vitest_1.describe)("kafka-contracts", () => {
    (0, vitest_1.it)("emits metadata change events matching the contract", async () => {
        const repository = new repository_1.InMemoryMetadataRepository();
        const publisher = new RecordingPublisher();
        const service = new service_1.MetadataRegistryService(repository, publisher);
        await service.registerNode("tenant-contract", {
            type: "asset",
            name: "Compressor",
            attributes: {},
            mappings: []
        });
        const event = publisher.events.at(0);
        (0, vitest_1.expect)(event).toBeDefined();
        (0, vitest_1.expect)(changeEventSchema.parse(event)).toBeTruthy();
    });
});
