import { MetadataNode, MetadataSchema, MetadataNodeType } from "./domain";

export interface MetadataRepository {
  upsertNode(node: MetadataNode): Promise<MetadataNode>;
  getNodeById(tenantId: string, id: string): Promise<MetadataNode | null>;
  listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]>;
  deleteNode(tenantId: string, id: string): Promise<void>;
  upsertSchema(schema: MetadataSchema): Promise<MetadataSchema>;
  getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null>;
}

export class InMemoryMetadataRepository implements MetadataRepository {
  private nodes = new Map<string, MetadataNode>();
  private schemas = new Map<string, MetadataSchema>();

  async upsertNode(node: MetadataNode): Promise<MetadataNode> {
    const key = this.nodeKey(node.tenantId, node.id);
    this.nodes.set(key, { ...node, updatedAt: new Date() });
    return this.nodes.get(key)!;
  }

  async getNodeById(tenantId: string, id: string): Promise<MetadataNode | null> {
    return this.nodes.get(this.nodeKey(tenantId, id)) ?? null;
  }

  async listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]> {
    return Array.from(this.nodes.values()).filter((node) => {
      const matchesTenant = node.tenantId === tenantId;
      const matchesParent = parentId ? node.parentId === parentId : true;
      const matchesType = type ? node.type === type : true;
      return matchesTenant && matchesParent && matchesType;
    });
  }

  async deleteNode(tenantId: string, id: string): Promise<void> {
    this.nodes.delete(this.nodeKey(tenantId, id));
  }

  async upsertSchema(schema: MetadataSchema): Promise<MetadataSchema> {
    const key = `${schema.type}@${schema.version}`;
    this.schemas.set(key, { ...schema, updatedAt: new Date() });
    return this.schemas.get(key)!;
  }

  async getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null> {
    if (version) {
      return this.schemas.get(`${type}@${version}`) ?? null;
    }
    const candidates = Array.from(this.schemas.entries())
      .filter(([key]) => key.startsWith(`${type}@`))
      .map(([, schema]) => schema)
      .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1));
    return candidates[0] ?? null;
  }

  private nodeKey(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }
}
