import { ConversationalFlow } from "@/components/conversational/conversational-flow";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Badge } from "@/components/ui/badge";

export default function ConversationPage() {
  return (
    <DashboardShell title="Conversational copilots">
      <div className="space-y-6">
        <section className="space-y-2">
          <Badge variant="secondary" className="w-max uppercase">
            Step 5.2.1
          </Badge>
          <div>
            <h2 className="text-lg font-semibold">
              Auth → workspace selection → facility insights
            </h2>
            <p className="text-sm text-muted-foreground">
              Simulated end-to-end conversational orchestrator bridging identity
              verification, workspace triage, and facility intelligence ready
              for pilot inspectors.
            </p>
          </div>
        </section>

        <ConversationalFlow />
      </div>
    </DashboardShell>
  );
}
