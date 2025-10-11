import { z } from "zod";
export const ModalitySchema = z.enum(["speech", "vision", "document"]);
export const AiIngestionRequestSchema = z.object({
    requestId: z.string(),
    tenantId: z.string(),
    assetId: z.string(),
    modality: ModalitySchema,
    captureTimestamp: z.union([z.string(), z.date()]).transform((value) => value instanceof Date ? value.toISOString() : value),
    sourceUri: z.string(),
    payloadHex: z.string().optional(),
    payloadBase64: z.string().optional(),
    metadata: z.record(z.any()).default({}),
    labels: z.record(z.string()).default({}),
    language: z.string().optional()
});
