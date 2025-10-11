import { Body, Controller, Post } from "@nestjs/common";
import { MetadataRegistryService } from "@intellispec/metadata-registry";
import { CompetitorMappingDto } from "../dto/competitor-mapping.dto";

@Controller("metadata/mappings")
export class MappingsController {
  constructor(private readonly service: MetadataRegistryService) {}

  @Post("competitor")
  mapCompetitor(@Body() body: CompetitorMappingDto) {
    return this.service.mapCompetitorHierarchy(
      {
        vendor: body.vendor,
        hierarchyPath: body.hierarchyPath,
        attributes: body.attributes ?? {}
      },
      body.targetType
    );
  }
}
