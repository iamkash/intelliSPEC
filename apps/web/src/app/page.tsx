import Link from "next/link";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const highlights = [
  {
    title: "Multimodal capture out of the box",
    description:
      "Whisper-powered speech, computer vision pipelines, and document ingestion converge into a single inspection timeline with deterministic fallbacks.",
    badge: "AI fabric",
  },
  {
    title: "Offline-first field execution",
    description:
      "CRDT-based sync keeps inspectors productive on vessels, rigs, and remote facilities while maintaining audit-ready change history.",
    badge: "Operations",
  },
  {
    title: "Governed marketplace architecture",
    description:
      "Composable modules ship behind entitlement and observability guardrails, ensuring upgrades land safely across tenants.",
    badge: "Marketplace",
  },
];

export default function Home() {
  return (
    <DashboardShell>
      <div className="space-y-4">
        <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-max mb-2">
                Pilot program
              </Badge>
              <CardTitle>
                AI-native inspections for high-stakes assets
              </CardTitle>
              <CardDescription>
                Orchestrate inspection planning, execution, and reporting across
                distributed teams. Temporal workflows, LangChain agents, and a
                governed marketplace keep every slice deployable yet compliant.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/plans">View execution plan</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="#highlights">Explore capabilities</Link>
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <MetricTile
                  label="Inspection cycle time"
                  value="↓ 37%"
                  helper="vs. legacy platforms"
                />
                <MetricTile
                  label="AI recommendation adoption"
                  value="92%"
                  helper="pilot inspector acceptance"
                />
                <MetricTile
                  label="Offline sync SLA"
                  value="< 90s"
                  helper="conflict resolution window"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="outline" className="w-max">
                Pilot slice
              </Badge>
              <CardTitle>External API Inspections</CardTitle>
              <CardDescription>
                Foundational module combining metadata, AI plan generation, and
                governed workflows to accelerate aboveground inspection cycles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <HighlightItem
                  title="Metadata parity"
                  description="Facility → component schema mapped to PCMS, Cordant, SAP, and Meridium hierarchies."
                />
                <HighlightItem
                  title="Cognitive copilots"
                  description="Temporal-powered agent orchestrations with deterministic fallbacks for speech, vision, and document capture."
                />
                <HighlightItem
                  title="Operational guardrails"
                  description="Role-aware workflows, kill switches, and audit trails ready for SOC2/FedRAMP review."
                />
              </div>
            </CardContent>
          </Card>
        </section>

        <section
          id="highlights"
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {highlights.map((item) => (
            <Card key={item.title} className="transition hover:shadow-md">
              <CardHeader>
                <Badge variant="outline" className="w-max">
                  {item.badge}
                </Badge>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </div>
    </DashboardShell>
  );
}

type MetricTileProps = {
  label: string;
  value: string;
  helper: string;
};

const MetricTile = ({ label, value, helper }: MetricTileProps) => (
  <div className="rounded-lg border bg-muted/50 p-3">
    <p className="text-xs font-medium text-muted-foreground">{label}</p>
    <p className="mt-2 text-xl font-bold">{value}</p>
    <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
  </div>
);

type HighlightItemProps = {
  title: string;
  description: string;
};

const HighlightItem = ({ title, description }: HighlightItemProps) => (
  <div className="space-y-1">
    <p className="text-sm font-medium">{title}</p>
    <p className="text-sm text-muted-foreground">{description}</p>
  </div>
);
