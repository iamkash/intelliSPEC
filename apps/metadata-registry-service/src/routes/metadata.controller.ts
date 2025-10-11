import { Body, Controller, Delete, Get, Headers, Param, Post, Put, Query } from "@nestjs/common";
import { MetadataRegistryService, MetadataNodeType, MetadataNode } from "@intellispec/metadata-registry";
import { CreateMetadataNodeDto } from "../dto/create-metadata-node.dto";
import { UpdateMetadataNodeDto } from "../dto/update-metadata-node.dto";

@Controller("metadata/nodes")
export class MetadataController {
  constructor(private readonly service: MetadataRegistryService) {}

  @Post()
  create(@Body() body: CreateMetadataNodeDto, @Headers("x-intellispec-tenant") tenantHeader?: string) {
    const tenantId = tenantHeader ?? body.tenantId ?? "default-tenant";
    return this.service.registerNode(tenantId, {
      type: body.type,
      name: body.name,
      parentId: body.parentId,
      attributes: body.attributes ?? {},
      modalityDescriptors: body.modalityDescriptors,
      mappings: body.mappings ?? []
    });
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() body: UpdateMetadataNodeDto,
    @Headers("x-intellispec-tenant") tenantHeader?: string
  ) {
    const partialBody = body as Partial<CreateMetadataNodeDto>;
    const tenantId = tenantHeader ?? partialBody.tenantId ?? "default-tenant";
    const updates: Partial<MetadataNode> = {};

    if (partialBody.attributes) {
      updates.attributes = partialBody.attributes;
    }
    if (partialBody.modalityDescriptors) {
      updates.modalityDescriptors = partialBody.modalityDescriptors;
    }
    if (partialBody.mappings) {
      updates.mappings = partialBody.mappings;
    }
    if (partialBody.name) {
      updates.name = partialBody.name;
    }
    if (partialBody.type) {
      updates.type = partialBody.type;
    }
    if (partialBody.parentId) {
      updates.parentId = partialBody.parentId;
    }

    return this.service.updateNode(tenantId, id, updates);
  }

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Query("tenantId") tenantId = "default-tenant",
    @Headers("x-intellispec-tenant") tenantHeader?: string
  ): Promise<void> {
    const resolvedTenant = tenantHeader ?? tenantId;
    return this.service.removeNode(resolvedTenant, id);
  }

  @Get(":id")
  findOne(
    @Param("id") id: string,
    @Query("tenantId") tenantId = "default-tenant",
    @Headers("x-intellispec-tenant") tenantHeader?: string
  ) {
    const resolvedTenant = tenantHeader ?? tenantId;
    return this.service.findNodeById(resolvedTenant, id);
  }

  @Get()
  list(
    @Query("tenantId") tenantId = "default-tenant",
    @Query("parentId") parentId?: string,
    @Query("type") type?: string,
    @Headers("x-intellispec-tenant") tenantHeader?: string
  ) {
    const normalizedType = type as MetadataNodeType | undefined;
    const resolvedTenant = tenantHeader ?? tenantId;
    return this.service.listChildren(resolvedTenant, parentId, normalizedType);
  }
}
