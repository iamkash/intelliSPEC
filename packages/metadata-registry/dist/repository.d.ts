import { MetadataNode, MetadataSchema, MetadataNodeType } from "./domain";
export interface MetadataRepository {
    upsertNode(node: MetadataNode): Promise<MetadataNode>;
    getNodeById(tenantId: string, id: string): Promise<MetadataNode | null>;
    listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]>;
    deleteNode(tenantId: string, id: string): Promise<void>;
    upsertSchema(schema: MetadataSchema): Promise<MetadataSchema>;
    getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null>;
}
export declare class InMemoryMetadataRepository implements MetadataRepository {
    private nodes;
    private schemas;
    upsertNode(node: MetadataNode): Promise<MetadataNode>;
    getNodeById(tenantId: string, id: string): Promise<MetadataNode | null>;
    listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]>;
    deleteNode(tenantId: string, id: string): Promise<void>;
    upsertSchema(schema: MetadataSchema): Promise<MetadataSchema>;
    getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null>;
    private nodeKey;
}
