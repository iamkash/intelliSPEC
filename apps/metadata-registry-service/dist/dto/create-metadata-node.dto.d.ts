import { MetadataNodeType } from "@intellispec/metadata-registry";
declare class ExternalMappingDto {
    sourceSystem: string;
    externalId: string;
    syncPolicy: "read" | "write" | "bidirectional";
}
declare class ModalityDto {
    supportsVideo?: boolean;
    supportsAudio?: boolean;
    sensorFeeds?: string[];
}
export declare class CreateMetadataNodeDto {
    tenantId?: string;
    type: MetadataNodeType;
    name: string;
    parentId?: string;
    attributes?: Record<string, unknown>;
    modalityDescriptors?: ModalityDto;
    mappings?: ExternalMappingDto[];
}
export {};
