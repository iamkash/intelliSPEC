"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  CheckCircle2,
  Factory,
  Layers,
  Lock,
  Radar,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type StageKey = "auth" | "workspace" | "insights";

type Workspace = {
  id: string;
  name: string;
  region: string;
  type: string;
  riskScore: number;
  facilities: Array<{
    name: string;
    openActions: number;
    priorityAlerts: number;
    predictedDowntimeHours: number;
  }>;
  highlights: string[];
};

type ChatMessage = {
  role: "assistant" | "user" | "system";
  content: ReactNode;
  timestamp: string;
};

const WORKSPACES: Workspace[] = [
  {
    id: "gulf-ops",
    name: "GulfUpstream Ops",
    region: "Gulf Coast",
    type: "Upstream | Offshore",
    riskScore: 0.42,
    facilities: [
      {
        name: "Thunder Bayou Platform",
        openActions: 6,
        priorityAlerts: 2,
        predictedDowntimeHours: 3.6,
      },
    ],
    highlights: [
      "Temporal workflows covering cathodic protection checks",
      "Vision anomalies trending down 11% week-over-week",
      "Compliance evidence pack ready for SOC2 handoff",
    ],
  },
  {
    id: "midstream-hub",
    name: "Midstream Integrity Hub",
    region: "Permian Basin",
    type: "Midstream | Pipelines",
    riskScore: 0.31,
    facilities: [
      {
        name: "Eagle Compression Station",
        openActions: 3,
        priorityAlerts: 1,
        predictedDowntimeHours: 1.2,
      },
    ],
    highlights: [
      "CRDT sync holding at 0 unresolved conflicts",
      "RAG copilots accepted for 94% of anomaly reviews",
      "Pressure differential trends stable for 18h window",
    ],
  },
  {
    id: "downstream-alliance",
    name: "Downstream Alliance",
    region: "Gulf → Atlantic Corridor",
    type: "Downstream | Terminals",
    riskScore: 0.55,
    facilities: [
      {
        name: "Harbor Blending Terminal",
        openActions: 9,
        priorityAlerts: 4,
        predictedDowntimeHours: 5.1,
      },
    ],
    highlights: [
      "AI plan adoption at 89% following inspector reviews",
      "Thermal anomalies detected on tank farm 12B",
      "Load balancing workflows queued for 02:00 UTC",
    ],
  },
];

const STAGES: Array<{
  key: StageKey;
  label: string;
  description: string;
  icon: typeof Lock;
}> = [
  {
    key: "auth",
    label: "Authenticate",
    description:
      "Confirm identity and fetch temporal session context scoped to tenant/realm.",
    icon: Lock,
  },
  {
    key: "workspace",
    label: "Select workspace",
    description:
      "Review available operational workspaces and elevate the one to collaborate in.",
    icon: Layers,
  },
  {
    key: "insights",
    label: "Facility insights",
    description:
      "Surface AI-curated integrity signals, anomalies, and recommended playbooks.",
    icon: Factory,
  },
];

const workspaceBadge = (workspace: Workspace) =>
  `${workspace.region} • ${workspace.type}`;

const formatDowntime = (hours?: number) =>
  typeof hours === "number" ? hours.toFixed(1) : "0.0";

export const ConversationalFlow = () => {
  const [stage, setStage] = useState<StageKey>("auth");
  const [selectedWorkspaceId, setSelectedWorkspaceId] =
    useState<string>(WORKSPACES[0]?.id ?? "");

  const currentWorkspace = useMemo(
    () => WORKSPACES.find((workspace) => workspace.id === selectedWorkspaceId),
    [selectedWorkspaceId],
  );

  const handleAdvance = () => {
    setStage((prev) => {
      if (prev === "auth") return "workspace";
      if (prev === "workspace") return "insights";
      return prev;
    });
  };

  const handleBack = () => {
    setStage((prev) => {
      if (prev === "insights") return "workspace";
      if (prev === "workspace") return "auth";
      return prev;
    });
  };

  const messages: Record<StageKey, ChatMessage[]> = useMemo(
    () => ({
      auth: [
        {
          role: "assistant",
          timestamp: "08:31",
          content: (
            <p>
              Morning, Maya. I&apos;ve initiated the Keycloak OAuth flow and
              detected your field integrity lead role with SOC2 scope.
            </p>
          ),
        },
        {
          role: "system",
          timestamp: "08:31",
          content: (
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>MFA challenge satisfied — FIDO2 token + voice match</span>
            </div>
          ),
        },
        {
          role: "assistant",
          timestamp: "08:32",
          content: (
            <p>
              Session hardened. I see {WORKSPACES.length} workspaces you
              routinely operate across. Ready to continue?
            </p>
          ),
        },
      ],
      workspace: [
        {
          role: "assistant",
          timestamp: "08:32",
          content: (
            <p>
              Here&apos;s the latest signal snapshot. Pick where you want to
              collaborate first and I&apos;ll pre-fetch telemetry.
            </p>
          ),
        },
        ...(currentWorkspace
          ? [
              {
                role: "user" as const,
                timestamp: "08:33",
                content: (
                  <p>
                    Focus on{" "}
                    <span className="font-semibold">
                      {currentWorkspace.name}
                    </span>{" "}
                    — let&apos;s triage today&apos;s anomalies.
                  </p>
                ),
              },
              {
                role: "assistant" as const,
                timestamp: "08:33",
                content: (
                  <p>
                    Copy that. Pulling live context for{" "}
                    <span className="font-semibold">
                      {currentWorkspace.facilities[0]?.name}
                    </span>{" "}
                    and syncing open actions into your board.
                  </p>
                ),
              },
            ]
          : []),
      ],
      insights: [
        {
          role: "assistant",
          timestamp: "08:34",
          content: (
            <p>
              Consolidated the latest inspection signals for{" "}
              <span className="font-semibold">
                {currentWorkspace?.facilities[0]?.name}
              </span>
              . There are{" "}
              <span className="font-semibold">
                {currentWorkspace?.facilities[0]?.priorityAlerts ?? 0}
              </span>{" "}
              priority alerts waiting.
            </p>
          ),
        },
        {
          role: "assistant",
          timestamp: "08:34",
          content: (
            <p>
              Predicted downtime is{" "}
              <span className="font-semibold">
                {formatDowntime(
                  currentWorkspace?.facilities[0]?.predictedDowntimeHours,
                )}
                h
              </span>{" "}
              if we ignore interventions. I&apos;ve queued recommended playbooks
              if you want to deploy them.
            </p>
          ),
        },
        {
          role: "user",
          timestamp: "08:35",
          content: (
            <p>
              Perfect. Surface the high-risk tasks and export an audit bundle
              for the shift supervisor.
            </p>
          ),
        },
        {
          role: "assistant",
          timestamp: "08:35",
          content: (
            <p>
              Audit bundle is staged in MinIO and I&apos;ve broadcast the play
              queue to the inspection crew. Anything else before we wrap?
            </p>
          ),
        },
      ],
    }),
    [currentWorkspace],
  );

  const sidebarContent = useMemo(() => {
    if (!currentWorkspace) {
      return null;
    }

    if (stage === "auth") {
      return (
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-medium text-foreground">Session fingerprint</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>Realm: multi-tenant/OGX</li>
              <li>Roles: Integrity Lead, Temporal Operator</li>
              <li>Device posture: compliant · CrowdStrike attested</li>
            </ul>
          </div>
          <Separator />
          <div>
            <p className="font-medium text-foreground">Next actions</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>Issue scoped JWT (exp 2h)</li>
              <li>Prefetch workspace entitlements</li>
              <li>Stage offline sync envelope</li>
            </ul>
          </div>
        </div>
      );
    }

    if (stage === "workspace") {
      return (
        <div className="space-y-3 text-sm">
          <div className="rounded-lg border border-dashed bg-muted/40 p-3">
            <p className="font-medium text-foreground">Current selection</p>
            <p className="mt-1 text-muted-foreground">
              {currentWorkspace.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {workspaceBadge(currentWorkspace)}
            </p>
          </div>
          <div>
            <p className="font-medium text-foreground">Signal digest</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>
                Risk index:{" "}
                <span className="font-semibold text-foreground">
                  {(currentWorkspace.riskScore * 100).toFixed(0)}%
                </span>
              </li>
              <li>
                Open actions:{" "}
                <span className="font-semibold text-foreground">
                  {currentWorkspace.facilities[0]?.openActions}
                </span>
              </li>
              <li>
                Priority alerts:{" "}
                <span className="font-semibold text-foreground">
                  {currentWorkspace.facilities[0]?.priorityAlerts}
                </span>
              </li>
            </ul>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-foreground">Recommended playbooks</p>
          <ul className="mt-2 space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
              <span>Deploy cathodic inspection crew with offline bundle</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
              <span>Trigger vision re-scan on thermal anomaly cluster</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
              <span>Notify compliance officer with updated audit digest</span>
            </li>
          </ul>
        </div>
        <Separator />
        <div>
          <p className="font-medium text-foreground">Telemetry window</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>Data cut: last 6h (auto-refresh every 5m)</li>
            <li>Model provenance: GPT-5 Ops (primary) · Claude 3.7 (fallback)</li>
            <li>Offline sync envelope staged in intelliSPEC Edge</li>
          </ul>
        </div>
      </div>
    );
  }, [currentWorkspace, stage]);

  const sessionTimestamp = useMemo(
    () => new Date().toLocaleTimeString(),
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {STAGES.map((item, index) => (
          <Button
            key={item.key}
            type="button"
            size="sm"
            variant={stage === item.key ? "default" : "outline"}
            onClick={() => setStage(item.key)}
            className="flex items-center gap-2"
          >
            <item.icon className="h-4 w-4" />
            <span className="hidden sm:inline">
              {index + 1}. {item.label}
            </span>
            <span className="sm:hidden">{index + 1}</span>
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader className="space-y-3">
            <div>
              <Badge variant="outline" className="w-max">
                Conversational agent
              </Badge>
              <CardTitle className="mt-2 text-lg">
                {STAGES.find((entry) => entry.key === stage)?.label}
              </CardTitle>
              <CardDescription>
                {STAGES.find((entry) => entry.key === stage)?.description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleBack}
                disabled={stage === "auth"}
              >
                Back
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleAdvance}
                disabled={stage === "insights"}
              >
                Continue
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <ConversationTranscript messages={messages[stage]} />

            {stage === "auth" && (
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">Keycloak OAuth</Badge>
                <Badge variant="secondary">Temporal session</Badge>
                <Badge variant="secondary">Device posture: compliant</Badge>
              </div>
            )}

            {stage === "workspace" && (
              <WorkspacePicker
                workspaces={WORKSPACES}
                activeId={selectedWorkspaceId}
                onSelect={setSelectedWorkspaceId}
              />
            )}

            {stage === "insights" && currentWorkspace && (
              <div className="rounded-lg border border-dashed bg-muted/40 p-4">
                <p className="text-sm font-medium text-foreground">
                  Focus highlights
                </p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {currentWorkspace.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <Radar className="mt-0.5 h-4 w-4 text-primary" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Tracked session: {sessionTimestamp}</span>
            <span>Audit log forwarded to Temporal workflow queue</span>
          </CardFooter>
        </Card>

        <Card className="h-full border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Flow context</CardTitle>
            <CardDescription>
              Real-time signals supporting the conversational copilots.
            </CardDescription>
          </CardHeader>
          <CardContent>{sidebarContent}</CardContent>
        </Card>
      </div>
    </div>
  );
};

const ConversationTranscript = ({
  messages,
}: {
  messages: ChatMessage[];
}) => (
  <div className="space-y-4">
    {messages.map((message, index) => (
      <ChatBubble key={`${message.role}-${index}`} {...message} />
    ))}
  </div>
);

const ChatBubble = ({ role, content, timestamp }: ChatMessage) => {
  const alignment =
    role === "user"
      ? "items-end"
      : role === "system"
        ? "items-center"
        : "items-start";
  const bubbleStyles = cn(
    "max-w-[28rem] rounded-2xl px-4 py-2 text-sm shadow-sm transition",
    role === "user"
      ? "bg-primary text-primary-foreground"
      : role === "assistant"
        ? "bg-muted text-foreground"
        : "border border-dashed border-muted-foreground/40 bg-background text-muted-foreground",
  );

  const label =
    role === "assistant"
      ? "AI orchestrator"
      : role === "user"
        ? "You"
        : "System";

  return (
    <div className={cn("flex flex-col gap-1", alignment)}>
      <div className={bubbleStyles}>{content}</div>
      <span className="text-xs uppercase tracking-wide text-muted-foreground">
        {label} · {timestamp}
      </span>
    </div>
  );
};

const WorkspacePicker = ({
  workspaces,
  activeId,
  onSelect,
}: {
  workspaces: Workspace[];
  activeId: string;
  onSelect: (id: string) => void;
}) => (
  <div className="space-y-3">
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      Available workspaces
    </p>
    {workspaces.map((workspace) => {
      const isActive = workspace.id === activeId;
      return (
        <button
          key={workspace.id}
          type="button"
          onClick={() => onSelect(workspace.id)}
          className={cn(
            "w-full rounded-xl border p-4 text-left transition hover:border-primary/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
            isActive
              ? "border-primary bg-primary/5 ring-offset-background"
              : "border-border ring-offset-background",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-foreground">{workspace.name}</p>
              <p className="text-xs text-muted-foreground">
                {workspaceBadge(workspace)}
              </p>
            </div>
            <Badge variant={isActive ? "default" : "secondary"}>
              Risk {(workspace.riskScore * 100).toFixed(0)}%
            </Badge>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">
                {workspace.facilities[0]?.openActions}
              </span>{" "}
              open actions
            </li>
            <li>
              <span className="font-medium text-foreground">
                {workspace.facilities[0]?.priorityAlerts}
              </span>{" "}
              priority alerts
            </li>
            <li>
              <span className="font-medium text-foreground">
                {formatDowntime(
                  workspace.facilities[0]?.predictedDowntimeHours,
                )}
                h
              </span>{" "}
              predicted downtime
            </li>
          </ul>
        </button>
      );
    })}
  </div>
);
