import { CompetitorMappingInput, MetadataNodeType } from "./domain";

export interface CompetitorMappingResultEntry {
  stage: number;
  source: string;
  targetType?: MetadataNodeType;
  note?: string;
}

export interface CompetitorMappingResult {
  vendor: string;
  canonicalPath: CompetitorMappingResultEntry[];
  targetType: MetadataNodeType;
  normalizedAttributes: Record<string, unknown>;
}

type AdapterFn = (input: CompetitorMappingInput, targetType: MetadataNodeType) => CompetitorMappingResult;

const adapters: Record<string, AdapterFn> = {
  pcms: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: undefined, note: "Business unit rolls into facility grouping" },
      { targetType: "facility" },
      { targetType: "unit" },
      { targetType: "system" },
      { targetType: "circuit" },
      { targetType: "asset" }
    ]);

    const circuitName = input.hierarchyPath[4] ?? input.hierarchyPath[input.hierarchyPath.length - 2];
    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        corrosionCircuit: circuitName,
        corrosionStrategy: "api-510",
        ...input.attributes
      }
    };
  }),
  sap: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: undefined, note: "Company code represented as tenant metadata" },
      { targetType: "facility" },
      { targetType: "system", note: "Functional Location" },
      { targetType: "asset", note: "Equipment" },
      { targetType: "measurement", note: "Serial number mapped to measurements" }
    ]);

    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        functionalLocationDepth: Math.max(input.hierarchyPath.length - 2, 0),
        equipmentId: input.hierarchyPath[input.hierarchyPath.length - 2],
        ...input.attributes
      }
    };
  }),
  meridium: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: "facility" },
      { targetType: "asset" },
      { targetType: "system", note: "Component" },
      { targetType: "measurement", note: "Inspection Point" }
    ]);

    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        riskMatrix: input.attributes?.riskMatrix ?? "default",
        inspectionInterval: input.attributes?.inspectionInterval ?? "condition-based",
        ...input.attributes
      }
    };
  }),
  cordant: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: undefined, note: "Enterprise layer documented at tenant metadata" },
      { targetType: "facility" },
      { targetType: "unit", note: "Area" },
      { targetType: "system", note: "Unit" },
      { targetType: "asset" }
    ]);

    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        eventTrackingEnabled: true,
        ...input.attributes
      }
    };
  }),
  primavera: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: undefined, note: "EPS tracked as portfolio metadata" },
      { targetType: "facility", note: "Project" },
      { targetType: "system", note: "WBS" },
      { targetType: "asset", note: "Activity" },
      { targetType: "measurement", note: "Resource rolled into measurement" }
    ]);

    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        scheduleIntegration: true,
        resourcePool: input.hierarchyPath[input.hierarchyPath.length - 1],
        ...input.attributes
      }
    };
  }),
  cmms: withAttributes((input, targetType) => {
    const path = buildPath(input.hierarchyPath, [
      { targetType: "facility" },
      { targetType: "system", note: "Location" },
      { targetType: "asset" },
      { targetType: "measurement", note: "Work Order" }
    ]);

    return {
      canonicalPath: ensureTarget(path, targetType, input.hierarchyPath),
      normalizedAttributes: {
        workOrderSync: true,
        ...input.attributes
      }
    };
  })
};

export function mapCompetitorHierarchy(input: CompetitorMappingInput, targetType: MetadataNodeType): CompetitorMappingResult {
  const vendorKey = normalizeVendor(input.vendor);
  const adapter = adapters[vendorKey];

  if (!adapter) {
    throw new Error(`Unsupported competitor vendor: ${input.vendor}`);
  }

  const { canonicalPath, normalizedAttributes } = adapter(input, targetType);

  return {
    vendor: vendorKey,
    canonicalPath,
    targetType,
    normalizedAttributes: {
      ...normalizedAttributes,
      vendorKey,
      sourceHierarchy: input.hierarchyPath,
      mappedAt: new Date().toISOString()
    }
  };
}

function normalizeVendor(vendor: string): string {
  return vendor.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function buildPath(path: string[], templates: Array<{ targetType?: MetadataNodeType; note?: string }>): CompetitorMappingResultEntry[] {
  return path.map((source, index) => {
    const fallbackTemplate = templates.length > 0 ? templates[templates.length - 1] : { targetType: undefined };
    const template = templates[index] ?? fallbackTemplate;
    return {
      stage: index + 1,
      source,
      targetType: template.targetType,
      note: template.note
    };
  });
}

function ensureTarget(
  path: CompetitorMappingResultEntry[],
  targetType: MetadataNodeType,
  sourcePath: string[]
): CompetitorMappingResultEntry[] {
  if (path.some((entry) => entry.targetType === targetType)) {
    return path;
  }

  return [
    ...path,
    {
      stage: path.length + 1,
      source: sourcePath[sourcePath.length - 1] ?? targetType,
      targetType,
      note: "Appended to satisfy requested target type"
    }
  ];
}

function withAttributes(fn: (input: CompetitorMappingInput, targetType: MetadataNodeType) => {
  canonicalPath: CompetitorMappingResultEntry[];
  normalizedAttributes: Record<string, unknown>;
}): AdapterFn {
  return (input, targetType) => ({
    vendor: normalizeVendor(input.vendor),
    targetType,
    ...fn(input, targetType)
  });
}
