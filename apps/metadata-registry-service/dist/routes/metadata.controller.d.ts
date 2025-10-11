import { MetadataRegistryService, MetadataNode } from "@intellispec/metadata-registry";
import { CreateMetadataNodeDto } from "../dto/create-metadata-node.dto";
import { UpdateMetadataNodeDto } from "../dto/update-metadata-node.dto";
export declare class MetadataController {
    private readonly service;
    constructor(service: MetadataRegistryService);
    create(body: CreateMetadataNodeDto, tenantHeader?: string): Promise<MetadataNode>;
    update(id: string, body: UpdateMetadataNodeDto, tenantHeader?: string): Promise<MetadataNode>;
    remove(id: string, tenantId?: string, tenantHeader?: string): Promise<void>;
    findOne(id: string, tenantId?: string, tenantHeader?: string): Promise<MetadataNode | null>;
    list(tenantId?: string, parentId?: string, type?: string, tenantHeader?: string): Promise<MetadataNode[]>;
}
