-- Metadata registry bootstrap schema
CREATE TABLE IF NOT EXISTS metadata_nodes (
  id UUID NOT NULL,
  tenant_id TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  parent_id UUID NULL,
  attributes JSONB DEFAULT '{}'::jsonb NOT NULL,
  modality_descriptors JSONB DEFAULT '{}'::jsonb NOT NULL,
  mappings JSONB DEFAULT '[]'::jsonb NOT NULL,
  version INTEGER DEFAULT 1 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (tenant_id, id)
);

CREATE INDEX IF NOT EXISTS idx_metadata_nodes_tenant_parent
  ON metadata_nodes (tenant_id, parent_id);

CREATE TABLE IF NOT EXISTS metadata_schemas (
  id UUID NOT NULL,
  type TEXT NOT NULL,
  version TEXT NOT NULL,
  json_schema JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (type, version)
);

CREATE TABLE IF NOT EXISTS metadata_migrations (
  id SERIAL PRIMARY KEY,
  version TEXT NOT NULL UNIQUE,
  applied_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
