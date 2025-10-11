export type MetadataNodeType = "facility" | "unit" | "system" | "asset" | "circuit" | "measurement";
export interface ExternalMapping {
    sourceSystem: string;
    externalId: string;
    syncPolicy: "read" | "write" | "bidirectional";
}
export interface MetadataNode {
    id: string;
    tenantId: string;
    type: MetadataNodeType;
    name: string;
    parentId?: string;
    attributes: Record<string, unknown>;
    modalityDescriptors?: {
        supportsVideo?: boolean;
        supportsAudio?: boolean;
        sensorFeeds?: string[];
    };
    mappings: ExternalMapping[];
    version: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface MetadataSchema {
    id: string;
    type: MetadataNodeType;
    version: string;
    jsonSchema: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}
export interface CompetitorMappingInput {
    vendor: string;
    hierarchyPath: string[];
    attributes?: Record<string, unknown>;
}
export interface MetadataChangeEvent {
    tenantId: string;
    nodeId: string;
    type: MetadataNodeType;
    operation: "created" | "updated" | "deleted";
    correlationId: string;
    timestamp: string;
}
