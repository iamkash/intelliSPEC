import { CompetitorMappingInput, MetadataChangeEvent, MetadataNode, MetadataNodeType, MetadataSchema } from "./domain";
import { MetadataRepository } from "./repository";
import { CompetitorMappingResult } from "./competitor-adapters";
export interface EventPublisher {
    publish(event: MetadataChangeEvent): Promise<void>;
}
export declare class MetadataRegistryService {
    private readonly repository;
    private readonly publisher;
    constructor(repository: MetadataRepository, publisher: EventPublisher);
    registerNode(tenantId: string, payload: Omit<MetadataNode, "id" | "tenantId" | "createdAt" | "updatedAt" | "version">): Promise<MetadataNode>;
    updateNode(tenantId: string, id: string, updates: Partial<MetadataNode>): Promise<MetadataNode>;
    removeNode(tenantId: string, id: string): Promise<void>;
    findNodeById(tenantId: string, id: string): Promise<MetadataNode | null>;
    listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]>;
    registerSchema(input: {
        type: MetadataNodeType;
        version: string;
        jsonSchema: Record<string, unknown>;
        id?: string;
    }): Promise<MetadataSchema>;
    getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null>;
    mapCompetitorHierarchy(input: CompetitorMappingInput, targetType: MetadataNodeType): Promise<CompetitorMappingResult>;
    private buildEvent;
}
