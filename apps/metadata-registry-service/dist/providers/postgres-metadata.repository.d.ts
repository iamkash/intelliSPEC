import { OnModuleDestroy } from "@nestjs/common";
import { PoolConfig } from "pg";
import { MetadataNode, MetadataNodeType, MetadataRepository, MetadataSchema } from "@intellispec/metadata-registry";
interface PostgresMetadataRepositoryOptions {
    connectionString: string;
    poolConfig?: PoolConfig;
}
export declare class PostgresMetadataRepository implements MetadataRepository, OnModuleDestroy {
    private readonly options;
    private readonly pool;
    private readonly logger;
    constructor(options: PostgresMetadataRepositoryOptions);
    upsertNode(node: MetadataNode): Promise<MetadataNode>;
    getNodeById(tenantId: string, id: string): Promise<MetadataNode | null>;
    listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]>;
    deleteNode(tenantId: string, id: string): Promise<void>;
    upsertSchema(schema: MetadataSchema): Promise<MetadataSchema>;
    getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null>;
    onModuleDestroy(): Promise<void>;
    private mapNode;
    private mapSchema;
    private deserialize;
}
export {};
