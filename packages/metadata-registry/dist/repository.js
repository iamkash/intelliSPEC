"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryMetadataRepository = void 0;
class InMemoryMetadataRepository {
    constructor() {
        this.nodes = new Map();
        this.schemas = new Map();
    }
    async upsertNode(node) {
        const key = this.nodeKey(node.tenantId, node.id);
        this.nodes.set(key, { ...node, updatedAt: new Date() });
        return this.nodes.get(key);
    }
    async getNodeById(tenantId, id) {
        return this.nodes.get(this.nodeKey(tenantId, id)) ?? null;
    }
    async listChildren(tenantId, parentId, type) {
        return Array.from(this.nodes.values()).filter((node) => {
            const matchesTenant = node.tenantId === tenantId;
            const matchesParent = parentId ? node.parentId === parentId : true;
            const matchesType = type ? node.type === type : true;
            return matchesTenant && matchesParent && matchesType;
        });
    }
    async deleteNode(tenantId, id) {
        this.nodes.delete(this.nodeKey(tenantId, id));
    }
    async upsertSchema(schema) {
        const key = `${schema.type}@${schema.version}`;
        this.schemas.set(key, { ...schema, updatedAt: new Date() });
        return this.schemas.get(key);
    }
    async getSchema(type, version) {
        if (version) {
            return this.schemas.get(`${type}@${version}`) ?? null;
        }
        const candidates = Array.from(this.schemas.entries())
            .filter(([key]) => key.startsWith(`${type}@`))
            .map(([, schema]) => schema)
            .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1));
        return candidates[0] ?? null;
    }
    nodeKey(tenantId, id) {
        return `${tenantId}:${id}`;
    }
}
exports.InMemoryMetadataRepository = InMemoryMetadataRepository;
