"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetadataSchemaController = void 0;
const common_1 = require("@nestjs/common");
const metadata_registry_1 = require("@intellispec/metadata-registry");
const create_metadata_schema_dto_1 = require("../dto/create-metadata-schema.dto");
let MetadataSchemaController = class MetadataSchemaController {
    constructor(service) {
        this.service = service;
    }
    create(body) {
        return this.service.registerSchema({
            id: body.id,
            type: body.type,
            version: body.version,
            jsonSchema: body.jsonSchema
        });
    }
    getSchema(type, version) {
        return this.service.getSchema(type, version);
    }
};
exports.MetadataSchemaController = MetadataSchemaController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_metadata_schema_dto_1.CreateMetadataSchemaDto]),
    __metadata("design:returntype", void 0)
], MetadataSchemaController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(":type"),
    __param(0, (0, common_1.Param)("type")),
    __param(1, (0, common_1.Query)("version")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MetadataSchemaController.prototype, "getSchema", null);
exports.MetadataSchemaController = MetadataSchemaController = __decorate([
    (0, common_1.Controller)("metadata/schemas"),
    __metadata("design:paramtypes", [metadata_registry_1.MetadataRegistryService])
], MetadataSchemaController);
//# sourceMappingURL=schema.controller.js.map