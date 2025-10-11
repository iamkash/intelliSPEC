import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { MetadataRegistryService, MetadataNodeType } from "@intellispec/metadata-registry";
import { CreateMetadataSchemaDto } from "../dto/create-metadata-schema.dto";

@Controller("metadata/schemas")
export class MetadataSchemaController {
  constructor(private readonly service: MetadataRegistryService) {}

  @Post()
  create(@Body() body: CreateMetadataSchemaDto) {
    return this.service.registerSchema({
      id: body.id,
      type: body.type,
      version: body.version,
      jsonSchema: body.jsonSchema
    });
  }

  @Get(":type")
  getSchema(@Param("type") type: MetadataNodeType, @Query("version") version?: string) {
    return this.service.getSchema(type, version);
  }
}
