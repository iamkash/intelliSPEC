import { IsArray, IsIn, IsObject, IsOptional, IsString } from "class-validator";
import { MetadataNodeType } from "@intellispec/metadata-registry";

export class CompetitorMappingDto {
  @IsString()
  vendor!: string;

  @IsArray()
  @IsString({ each: true })
  hierarchyPath!: string[];

  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;

  @IsIn(["facility", "unit", "system", "asset", "circuit", "measurement"])
  targetType!: MetadataNodeType;
}
