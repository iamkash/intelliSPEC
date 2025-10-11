import { z } from "zod";
const operations = [
    "create",
    "update",
    "delete",
    "sync-start",
    "sync-complete",
    "sync-failure",
    "realm-import",
    "realm-sync",
    "client-provision",
    "client-sync",
    "scim-configure",
    "deactivate",
    "soft-delete",
    "purge",
    "sync-replay",
    "sync-rollback"
];
export const scimAuditEventSchema = z.object({
    timestamp: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid timestamp"),
    realm: z.string(),
    provider: z.string(),
    operation: z.enum(operations),
    subject: z.string(),
    status: z.enum(["success", "warning", "error"]),
    latencyMs: z.number().nonnegative(),
    metadata: z.record(z.any()).optional()
}).superRefine((value, ctx) => {
    const kafkaKey = value.metadata?.kafkaKey;
    if (kafkaKey && !kafkaKey.startsWith(`${value.realm}:`)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "metadata.kafkaKey must start with realm prefix",
            path: ["metadata", "kafkaKey"]
        });
    }
});
