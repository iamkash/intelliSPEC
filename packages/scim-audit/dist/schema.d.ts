import { z } from "zod";
export declare const scimAuditEventSchema: z.ZodEffects<z.ZodObject<{
    timestamp: z.ZodEffects<z.ZodString, string, string>;
    realm: z.ZodString;
    provider: z.ZodString;
    operation: z.ZodEnum<["create", "update", "delete", "sync-start", "sync-complete", "sync-failure", "realm-import", "realm-sync", "client-provision", "client-sync", "scim-configure", "deactivate", "soft-delete", "purge", "sync-replay", "sync-rollback"]>;
    subject: z.ZodString;
    status: z.ZodEnum<["success", "warning", "error"]>;
    latencyMs: z.ZodNumber;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    timestamp: string;
    status: "success" | "warning" | "error";
    realm: string;
    provider: string;
    operation: "create" | "update" | "delete" | "sync-start" | "sync-complete" | "sync-failure" | "realm-import" | "realm-sync" | "client-provision" | "client-sync" | "scim-configure" | "deactivate" | "soft-delete" | "purge" | "sync-replay" | "sync-rollback";
    subject: string;
    latencyMs: number;
    metadata?: Record<string, any> | undefined;
}, {
    timestamp: string;
    status: "success" | "warning" | "error";
    realm: string;
    provider: string;
    operation: "create" | "update" | "delete" | "sync-start" | "sync-complete" | "sync-failure" | "realm-import" | "realm-sync" | "client-provision" | "client-sync" | "scim-configure" | "deactivate" | "soft-delete" | "purge" | "sync-replay" | "sync-rollback";
    subject: string;
    latencyMs: number;
    metadata?: Record<string, any> | undefined;
}>, {
    timestamp: string;
    status: "success" | "warning" | "error";
    realm: string;
    provider: string;
    operation: "create" | "update" | "delete" | "sync-start" | "sync-complete" | "sync-failure" | "realm-import" | "realm-sync" | "client-provision" | "client-sync" | "scim-configure" | "deactivate" | "soft-delete" | "purge" | "sync-replay" | "sync-rollback";
    subject: string;
    latencyMs: number;
    metadata?: Record<string, any> | undefined;
}, {
    timestamp: string;
    status: "success" | "warning" | "error";
    realm: string;
    provider: string;
    operation: "create" | "update" | "delete" | "sync-start" | "sync-complete" | "sync-failure" | "realm-import" | "realm-sync" | "client-provision" | "client-sync" | "scim-configure" | "deactivate" | "soft-delete" | "purge" | "sync-replay" | "sync-rollback";
    subject: string;
    latencyMs: number;
    metadata?: Record<string, any> | undefined;
}>;
export type ScimAuditEvent = z.infer<typeof scimAuditEventSchema>;
