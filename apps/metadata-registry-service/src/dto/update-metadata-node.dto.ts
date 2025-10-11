import { PartialType } from "@nestjs/mapped-types";
import { CreateMetadataNodeDto } from "./create-metadata-node.dto";

export class UpdateMetadataNodeDto extends PartialType(CreateMetadataNodeDto) {}
