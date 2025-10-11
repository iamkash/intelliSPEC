import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { Pool, PoolConfig, QueryResultRow } from "pg";
import { ExternalMapping, MetadataNode, MetadataNodeType, MetadataRepository, MetadataSchema } from "@intellispec/metadata-registry";

interface PostgresMetadataRepositoryOptions {
  connectionString: string;
  poolConfig?: PoolConfig;
}

@Injectable()
export class PostgresMetadataRepository implements MetadataRepository, OnModuleDestroy {
  private readonly pool: Pool;
  private readonly logger = new Logger(PostgresMetadataRepository.name);

  constructor(private readonly options: PostgresMetadataRepositoryOptions) {
    this.pool = new Pool({
      connectionString: options.connectionString,
      ...options.poolConfig
    });
  }

  async upsertNode(node: MetadataNode): Promise<MetadataNode> {
    const result = await this.pool.query(
      `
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
      `,
      [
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
      ]
    );

    return this.mapNode(result.rows[0]);
  }

  async getNodeById(tenantId: string, id: string): Promise<MetadataNode | null> {
    const result = await this.pool.query(
      `
      SELECT *
      FROM metadata_nodes
      WHERE tenant_id = $1 AND id = $2
      `,
      [tenantId, id]
    );

    return result.rows[0] ? this.mapNode(result.rows[0]) : null;
  }

  async listChildren(tenantId: string, parentId?: string, type?: MetadataNodeType): Promise<MetadataNode[]> {
    const result = await this.pool.query(
      `
      SELECT *
      FROM metadata_nodes
      WHERE tenant_id = $1
        AND ($2::uuid IS NULL OR parent_id = $2)
        AND ($3::text IS NULL OR type = $3)
      ORDER BY name ASC
      `,
      [tenantId, parentId ?? null, type ?? null]
    );

    return result.rows.map((row) => this.mapNode(row));
  }

  async deleteNode(tenantId: string, id: string): Promise<void> {
    await this.pool.query(
      `
      DELETE FROM metadata_nodes
      WHERE tenant_id = $1 AND id = $2
      `,
      [tenantId, id]
    );
  }

  async upsertSchema(schema: MetadataSchema): Promise<MetadataSchema> {
    const result = await this.pool.query(
      `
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
      `,
      [schema.id, schema.type, schema.version, JSON.stringify(schema.jsonSchema ?? {}), schema.createdAt, schema.updatedAt]
    );

    return this.mapSchema(result.rows[0]);
  }

  async getSchema(type: MetadataNodeType, version?: string): Promise<MetadataSchema | null> {
    const result = await this.pool.query(
      `
      SELECT *
      FROM metadata_schemas
      WHERE type = $1
        AND ($2::text IS NULL OR version = $2)
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [type, version ?? null]
    );

    return result.rows[0] ? this.mapSchema(result.rows[0]) : null;
  }

  async onModuleDestroy(): Promise<void> {
    this.logger.log("Closing PostgreSQL connection pool");
    await this.pool.end();
  }

  private mapNode(row: QueryResultRow): MetadataNode {
    const attributes = this.deserialize<Record<string, unknown>>(row.attributes);
    const modality = this.deserialize<Record<string, unknown>>(row.modality_descriptors);
    const mappings = this.deserialize<ExternalMapping[]>(row.mappings) ?? [];

    return {
      id: row.id,
      tenantId: row.tenant_id,
      type: row.type as MetadataNodeType,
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

  private mapSchema(row: QueryResultRow): MetadataSchema {
    return {
      id: row.id,
      type: row.type as MetadataNodeType,
      version: row.version,
      jsonSchema: this.deserialize<Record<string, unknown>>(row.json_schema) ?? {},
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private deserialize<T>(value: unknown): T | null {
    if (value == null) {
      return null;
    }

    if (typeof value === "string") {
      try {
        return JSON.parse(value) as T;
      } catch (error) {
        this.logger.warn(`Failed to parse JSON column: ${(error as Error).message}`);
        return null;
      }
    }

    return value as T;
  }
}
