import { ScimAuditEvent } from "./schema";

export interface AnomalyReport {
  realm: string;
  provider: string;
  windowStart: Date;
  windowEnd: Date;
  highLatencyEvents: ScimAuditEvent[];
  errorEvents: ScimAuditEvent[];
}

export function detectAnomalies(events: ScimAuditEvent[], latencyThresholdMs = 5000): AnomalyReport | null {
  if (events.length === 0) {
    return null;
  }

  const highLatency = events.filter((event) => event.latencyMs > latencyThresholdMs);
  const errors = events.filter((event) => event.status === "error");

  if (highLatency.length === 0 && errors.length === 0) {
    return null;
  }

  return {
    realm: events[0].realm,
    provider: events[0].provider,
    windowStart: new Date(Math.min(...events.map((event) => Date.parse(event.timestamp)))),
    windowEnd: new Date(Math.max(...events.map((event) => Date.parse(event.timestamp)))),
    highLatencyEvents: highLatency,
    errorEvents: errors
  };
}
