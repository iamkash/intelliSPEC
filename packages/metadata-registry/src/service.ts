import { CompetitorMappingInput, MetadataChangeEvent, MetadataNode, MetadataNodeType, MetadataSchema } from "./domain";
import { MetadataRepository } from "./repository";
import { v4 as uuid } from "uuid";
import { mapCompetitorHierarchy as resolveCompetitorHierarchy, CompetitorMappingResult } from "./competitor-adapters";

export interface EventPublisher {
  publish(event: MetadataChangeEvent): Promise<void>;
}

export class MetadataRegistryService {
  constructor(private readonly repository: MetadataRepository, private readonly publisher: EventPublisher) {}

  async registerNode(tenantId: string, payload: Omit<MetadataNode, "id" | "tenantId" | "createdAt" | "updatedAt" | "version">): Promise<MetadataNode> {
    const node: MetadataNode = {
      ...payload,
      id: uuid(),
      tenantId,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const persisted = await this.repository.upsertNode(node);
    await this.publisher.publish(this.buildEvent(persisted, "created"));
    return persisted;
  }

  async updateNode(tenantId: string, id: string, updates: Partial<MetadataNode>): Promise<MetadataNode> {
    const existing = await this.repository.getNodeById(tenantId, id);
    if (!existing) {
      throw new Error(`Node ${id} not found for tenant ${tenantId}`);
    }

    const updated: MetadataNode = {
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

  async removeNode(tenantId: string, id: string): Promise<void> {
    const existing = await this.repository.getNodeById(tenantId, id);
    if (!existing) {
      return;
    }

    await this.repository.deleteNode(tenantId, id);
    await this.publisher.publish(this.buildEvent(existing, "deleted"));
  }

  async findNodeById(tenantId: string, id: string): Promise<MetadataNode | null> {
    return this.repository.getNodeById(tenantId, id);
  }

  async listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]> {
    return this.repository.listChildren(tenantId, parentId, type);
  }

  async registerSchema(input: {
    type: MetadataNodeType;
    version: string;
    jsonSchema: Record<string, unknown>;
    id?: string;
  }): Promise<MetadataSchema> {
    if (!input.jsonSchema) {
      throw new Error("Schema definition is required");
    }

    const schema: MetadataSchema = {
      id: input.id ?? uuid(),
      type: input.type,
      version: input.version,
      jsonSchema: input.jsonSchema,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return this.repository.upsertSchema(schema);
  }

  async getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null> {
    return this.repository.getSchema(type, version);
  }

  async mapCompetitorHierarchy(input: CompetitorMappingInput, targetType: MetadataNodeType): Promise<CompetitorMappingResult> {
    return resolveCompetitorHierarchy(input, targetType);
  }

  private buildEvent(node: MetadataNode, operation: MetadataChangeEvent["operation"]): MetadataChangeEvent {
    return {
      tenantId: node.tenantId,
      nodeId: node.id,
      type: node.type,
      operation,
      correlationId: uuid(),
      timestamp: new Date().toISOString()
    };
  }
}
