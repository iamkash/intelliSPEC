import { ScimAuditEvent } from "./schema";
export interface AnomalyReport {
    realm: string;
    provider: string;
    windowStart: Date;
    windowEnd: Date;
    highLatencyEvents: ScimAuditEvent[];
    errorEvents: ScimAuditEvent[];
}
export declare function detectAnomalies(events: ScimAuditEvent[], latencyThresholdMs?: number): AnomalyReport | null;
