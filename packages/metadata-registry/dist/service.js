"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetadataRegistryService = void 0;
const uuid_1 = require("uuid");
const competitor_adapters_1 = require("./competitor-adapters");
class MetadataRegistryService {
    constructor(repository, publisher) {
        this.repository = repository;
        this.publisher = publisher;
    }
    async registerNode(tenantId, payload) {
        const node = {
            ...payload,
            id: (0, uuid_1.v4)(),
            tenantId,
            version: 1,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        const persisted = await this.repository.upsertNode(node);
        await this.publisher.publish(this.buildEvent(persisted, "created"));
        return persisted;
    }
    async updateNode(tenantId, id, updates) {
        const existing = await this.repository.getNodeById(tenantId, id);
        if (!existing) {
            throw new Error(`Node ${id} not found for tenant ${tenantId}`);
        }
        const updated = {
            ...existing,
            ...updates,
            attributes: updates.attributes ? { ...existing.attributes, ...updates.attributes } : existing.attributes,
            modalityDescriptors: updates.modalityDescriptors
                ? { ...existing.modalityDescriptors, ...updates.modalityDescriptors }
                : existing.modalityDescriptors,
            mappings: updates.mappings ?? existing.mappings,
            version: existing.version + 1,
            updatedAt: new Date()
        };
        const persisted = await this.repository.upsertNode(updated);
        await this.publisher.publish(this.buildEvent(persisted, "updated"));
        return persisted;
    }
    async removeNode(tenantId, id) {
        const existing = await this.repository.getNodeById(tenantId, id);
        if (!existing) {
            return;
        }
        await this.repository.deleteNode(tenantId, id);
        await this.publisher.publish(this.buildEvent(existing, "deleted"));
    }
    async findNodeById(tenantId, id) {
        return this.repository.getNodeById(tenantId, id);
    }
    async listChildren(tenantId, parentId, type) {
        return this.repository.listChildren(tenantId, parentId, type);
    }
    async registerSchema(input) {
        if (!input.jsonSchema) {
            throw new Error("Schema definition is required");
        }
        const schema = {
            id: input.id ?? (0, uuid_1.v4)(),
            type: input.type,
            version: input.version,
            jsonSchema: input.jsonSchema,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        return this.repository.upsertSchema(schema);
    }
    async getSchema(type, version) {
        return this.repository.getSchema(type, version);
    }
    async mapCompetitorHierarchy(input, targetType) {
        return (0, competitor_adapters_1.mapCompetitorHierarchy)(input, targetType);
    }
    buildEvent(node, operation) {
        return {
            tenantId: node.tenantId,
            nodeId: node.id,
            type: node.type,
            operation,
            correlationId: (0, uuid_1.v4)(),
            timestamp: new Date().toISOString()
        };
    }
}
exports.MetadataRegistryService = MetadataRegistryService;
