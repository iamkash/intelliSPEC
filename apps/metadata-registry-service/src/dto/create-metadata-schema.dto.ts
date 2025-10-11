import { IsIn, IsObject, IsOptional, IsString } from "class-validator";
import { MetadataNodeType } from "@intellispec/metadata-registry";

export class CreateMetadataSchemaDto {
  @IsIn(["facility", "unit", "system", "asset", "circuit", "measurement"])
  type!: MetadataNodeType;

  @IsString()
  version!: string;

  @IsObject()
  jsonSchema!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  id?: string;
}
