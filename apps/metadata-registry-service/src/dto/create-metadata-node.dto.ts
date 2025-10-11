import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsIn, IsObject, IsOptional, IsString, ValidateNested } from "class-validator";
import { MetadataNodeType } from "@intellispec/metadata-registry";

class ExternalMappingDto {
  @IsString()
  sourceSystem!: string;

  @IsString()
  externalId!: string;

  @IsString()
  syncPolicy!: "read" | "write" | "bidirectional";
}

class ModalityDto {
  @IsOptional()
  @IsBoolean()
  supportsVideo?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsAudio?: boolean;

  @IsOptional()
  @IsArray()
  sensorFeeds?: string[];
}

export class CreateMetadataNodeDto {
  @IsOptional()
  @IsString()
  tenantId?: string;

  @IsIn(["facility", "unit", "system", "asset", "circuit", "measurement"])
  type!: MetadataNodeType;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;

  @IsOptional()
  @ValidateNested()
  @Type(() => ModalityDto)
  modalityDescriptors?: ModalityDto;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ExternalMappingDto)
  mappings?: ExternalMappingDto[];
}
