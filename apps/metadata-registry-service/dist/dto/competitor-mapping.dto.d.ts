import { MetadataNodeType } from "@intellispec/metadata-registry";
export declare class CompetitorMappingDto {
    vendor: string;
    hierarchyPath: string[];
    attributes?: Record<string, unknown>;
    targetType: MetadataNodeType;
}
