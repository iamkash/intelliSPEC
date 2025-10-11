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
var PostgresMetadataRepository_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgresMetadataRepository = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
let PostgresMetadataRepository = PostgresMetadataRepository_1 = class PostgresMetadataRepository {
    constructor(options) {
        this.options = options;
        this.logger = new common_1.Logger(PostgresMetadataRepository_1.name);
        this.pool = new pg_1.Pool({
            connectionString: options.connectionString,
            ...options.poolConfig
        });
    }
    async upsertNode(node) {
        const result = await this.pool.query(`
      INSERT INTO metadata_nodes (
        id,
        tenant_id,
        type,
        name,
        parent_id,
        attributes,
        modality_descriptors,
        mappings,
        version,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9, $10, $11)
      ON CONFLICT (tenant_id, id)
      DO UPDATE SET
        type = EXCLUDED.type,
        name = EXCLUDED.name,
        parent_id = EXCLUDED.parent_id,
        attributes = EXCLUDED.attributes,
        modality_descriptors = EXCLUDED.modality_descriptors,
        mappings = EXCLUDED.mappings,
        version = EXCLUDED.version,
        updated_at = EXCLUDED.updated_at
      RETURNING *
      `, [
            node.id,
            node.tenantId,
            node.type,
            node.name,
            node.parentId ?? null,
            JSON.stringify(node.attributes ?? {}),
            JSON.stringify(node.modalityDescriptors ?? {}),
            JSON.stringify(node.mappings ?? []),
            node.version,
            node.createdAt,
            node.updatedAt
        ]);
        return this.mapNode(result.rows[0]);
    }
    async getNodeById(tenantId, id) {
        const result = await this.pool.query(`
      SELECT *
      FROM metadata_nodes
      WHERE tenant_id = $1 AND id = $2
      `, [tenantId, id]);
        return result.rows[0] ? this.mapNode(result.rows[0]) : null;
    }
    async listChildren(tenantId, parentId, type) {
        const result = await this.pool.query(`
      SELECT *
      FROM metadata_nodes
      WHERE tenant_id = $1
        AND ($2::uuid IS NULL OR parent_id = $2)
        AND ($3::text IS NULL OR type = $3)
      ORDER BY name ASC
      `, [tenantId, parentId ?? null, type ?? null]);
        return result.rows.map((row) => this.mapNode(row));
    }
    async deleteNode(tenantId, id) {
        await this.pool.query(`
      DELETE FROM metadata_nodes
      WHERE tenant_id = $1 AND id = $2
      `, [tenantId, id]);
    }
    async upsertSchema(schema) {
        const result = await this.pool.query(`
      INSERT INTO metadata_schemas (
        id,
        type,
        version,
        json_schema,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4::jsonb, $5, $6)
      ON CONFLICT (type, version)
      DO UPDATE SET
        json_schema = EXCLUDED.json_schema,
        updated_at = EXCLUDED.updated_at
      RETURNING *
      `, [schema.id, schema.type, schema.version, JSON.stringify(schema.jsonSchema ?? {}), schema.createdAt, schema.updatedAt]);
        return this.mapSchema(result.rows[0]);
    }
    async getSchema(type, version) {
        const result = await this.pool.query(`
      SELECT *
      FROM metadata_schemas
      WHERE type = $1
        AND ($2::text IS NULL OR version = $2)
      ORDER BY created_at DESC
      LIMIT 1
      `, [type, version ?? null]);
        return result.rows[0] ? this.mapSchema(result.rows[0]) : null;
    }
    async onModuleDestroy() {
        this.logger.log("Closing PostgreSQL connection pool");
        await this.pool.end();
    }
    mapNode(row) {
        const attributes = this.deserialize(row.attributes);
        const modality = this.deserialize(row.modality_descriptors);
        const mappings = this.deserialize(row.mappings) ?? [];
        return {
            id: row.id,
            tenantId: row.tenant_id,
            type: row.type,
            name: row.name,
            parentId: row.parent_id ?? undefined,
            attributes: attributes ?? {},
            modalityDescriptors: modality ?? {},
            mappings,
            version: Number(row.version),
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapSchema(row) {
        return {
            id: row.id,
            type: row.type,
            version: row.version,
            jsonSchema: this.deserialize(row.json_schema) ?? {},
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    deserialize(value) {
        if (value == null) {
            return null;
        }
        if (typeof value === "string") {
            try {
                return JSON.parse(value);
            }
            catch (error) {
                this.logger.warn(`Failed to parse JSON column: ${error.message}`);
                return null;
            }
        }
        return value;
    }
};
exports.PostgresMetadataRepository = PostgresMetadataRepository;
exports.PostgresMetadataRepository = PostgresMetadataRepository = PostgresMetadataRepository_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], PostgresMetadataRepository);
//# sourceMappingURL=postgres-metadata.repository.js.map