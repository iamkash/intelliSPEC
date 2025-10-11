import { CompetitorMappingInput, MetadataNodeType } from "./domain";
export interface CompetitorMappingResultEntry {
    stage: number;
    source: string;
    targetType?: MetadataNodeType;
    note?: string;
}
export interface CompetitorMappingResult {
    vendor: string;
    canonicalPath: CompetitorMappingResultEntry[];
    targetType: MetadataNodeType;
    normalizedAttributes: Record<string, unknown>;
}
export declare function mapCompetitorHierarchy(input: CompetitorMappingInput, targetType: MetadataNodeType): CompetitorMappingResult;
