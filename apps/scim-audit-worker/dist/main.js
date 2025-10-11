import { Kafka } from "kafkajs";
import { Pool } from "pg";
import pino from "pino";
import { scimAuditEventSchema, detectAnomalies } from "@intellispec/scim-audit";
const logger = pino({ name: "scim-audit-worker" });
const kafka = new Kafka({
    clientId: "scim-audit-worker",
    brokers: (process.env.KAFKA_BROKERS ?? "localhost:9092").split(",")
});
const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID ?? "scim-audit" });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const topic = process.env.SCIM_AUDIT_TOPIC ?? "intellispec.identity.scim.audit";
async function persistEvent(event) {
    await pool.query(`INSERT INTO scim_audit_events (timestamp, realm, provider, operation, subject, status, latency_ms, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (timestamp, subject, operation) DO NOTHING`, [
        event.timestamp,
        event.realm,
        event.provider,
        event.operation,
        event.subject,
        event.status,
        event.latencyMs,
        event.metadata ?? {}
    ]);
}
async function run() {
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: false });
    const window = [];
    const windowSize = Number(process.env.ANOMALY_WINDOW ?? 50);
    await consumer.run({
        eachMessage: async ({ message }) => {
            if (!message.value) {
                return;
            }
            const json = JSON.parse(message.value.toString());
            const event = scimAuditEventSchema.parse(json);
            await persistEvent(event);
            window.push(event);
            if (window.length > windowSize) {
                window.shift();
            }
            const anomaly = detectAnomalies(window);
            if (anomaly) {
                logger.warn({ anomaly }, "SCIM anomaly detected");
                await pool.query(`INSERT INTO scim_audit_anomalies (realm, provider, window_start, window_end, high_latency_events, error_events)
           VALUES ($1, $2, $3, $4, $5, $6)`, [
                    anomaly.realm,
                    anomaly.provider,
                    anomaly.windowStart,
                    anomaly.windowEnd,
                    anomaly.highLatencyEvents,
                    anomaly.errorEvents
                ]);
            }
        }
    });
}
run().catch((error) => {
    logger.error(error, "SCIM audit worker failed");
    process.exit(1);
});
