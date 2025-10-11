import { MetadataRegistryService } from "@intellispec/metadata-registry";
import { CompetitorMappingDto } from "../dto/competitor-mapping.dto";
export declare class MappingsController {
    private readonly service;
    constructor(service: MetadataRegistryService);
    mapCompetitor(body: CompetitorMappingDto): Promise<import("@intellispec/metadata-registry").CompetitorMappingResult>;
}
