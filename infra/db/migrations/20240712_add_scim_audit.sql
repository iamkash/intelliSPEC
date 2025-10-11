CREATE TABLE IF NOT EXISTS scim_audit_events (
  timestamp TIMESTAMPTZ NOT NULL,
  realm TEXT NOT NULL,
  provider TEXT NOT NULL,
  operation TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL,
  latency_ms INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
  PRIMARY KEY (timestamp, subject, operation)
);

CREATE TABLE IF NOT EXISTS scim_audit_anomalies (
  id BIGSERIAL PRIMARY KEY,
  realm TEXT NOT NULL,
  provider TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  window_end TIMESTAMPTZ NOT NULL,
  high_latency_events JSONB NOT NULL,
  error_events JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
