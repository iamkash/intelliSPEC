import { MetadataNodeType } from "@intellispec/metadata-registry";
export declare class CreateMetadataSchemaDto {
    type: MetadataNodeType;
    version: string;
    jsonSchema: Record<string, unknown>;
    id?: string;
}
