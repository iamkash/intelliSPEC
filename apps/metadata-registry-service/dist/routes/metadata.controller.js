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
exports.MetadataController = void 0;
const common_1 = require("@nestjs/common");
const metadata_registry_1 = require("@intellispec/metadata-registry");
const create_metadata_node_dto_1 = require("../dto/create-metadata-node.dto");
const update_metadata_node_dto_1 = require("../dto/update-metadata-node.dto");
let MetadataController = class MetadataController {
    constructor(service) {
        this.service = service;
    }
    create(body, tenantHeader) {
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
    update(id, body, tenantHeader) {
        const partialBody = body;
        const tenantId = tenantHeader ?? partialBody.tenantId ?? "default-tenant";
        const updates = {};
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
    remove(id, tenantId = "default-tenant", tenantHeader) {
        const resolvedTenant = tenantHeader ?? tenantId;
        return this.service.removeNode(resolvedTenant, id);
    }
    findOne(id, tenantId = "default-tenant", tenantHeader) {
        const resolvedTenant = tenantHeader ?? tenantId;
        return this.service.findNodeById(resolvedTenant, id);
    }
    list(tenantId = "default-tenant", parentId, type, tenantHeader) {
        const normalizedType = type;
        const resolvedTenant = tenantHeader ?? tenantId;
        return this.service.listChildren(resolvedTenant, parentId, normalizedType);
    }
};
exports.MetadataController = MetadataController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("x-intellispec-tenant")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_metadata_node_dto_1.CreateMetadataNodeDto, String]),
    __metadata("design:returntype", void 0)
], MetadataController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)("x-intellispec-tenant")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_metadata_node_dto_1.UpdateMetadataNodeDto, String]),
    __metadata("design:returntype", void 0)
], MetadataController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Query)("tenantId")),
    __param(2, (0, common_1.Headers)("x-intellispec-tenant")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], MetadataController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Query)("tenantId")),
    __param(2, (0, common_1.Headers)("x-intellispec-tenant")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], MetadataController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)("tenantId")),
    __param(1, (0, common_1.Query)("parentId")),
    __param(2, (0, common_1.Query)("type")),
    __param(3, (0, common_1.Headers)("x-intellispec-tenant")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], MetadataController.prototype, "list", null);
exports.MetadataController = MetadataController = __decorate([
    (0, common_1.Controller)("metadata/nodes"),
    __metadata("design:paramtypes", [metadata_registry_1.MetadataRegistryService])
], MetadataController);
//# sourceMappingURL=metadata.controller.js.map