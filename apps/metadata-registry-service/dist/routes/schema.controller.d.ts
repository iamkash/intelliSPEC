import { MetadataRegistryService, MetadataNodeType } from "@intellispec/metadata-registry";
import { CreateMetadataSchemaDto } from "../dto/create-metadata-schema.dto";
export declare class MetadataSchemaController {
    private readonly service;
    constructor(service: MetadataRegistryService);
    create(body: CreateMetadataSchemaDto): Promise<import("@intellispec/metadata-registry").MetadataSchema>;
    getSchema(type: MetadataNodeType, version?: string): Promise<import("@intellispec/metadata-registry").MetadataSchema | null>;
}
