# Architecture Diagrams

These Mermaid diagrams complement the architecture documentation in `docs/executive-plan.md`. They can be rendered by any Mermaid-compatible tooling (e.g., VS Code Mermaid preview, GitHub, MkDocs with Mermaid support).

| Diagram | Description |
| --- | --- |
| `overall-architecture.mmd` | High-level component view showing clients, gateway, domain services, GPT-5 agent layer, data plane, and observability. Embedded in Section 1 of the executive plan. |
| `network-topology.mmd` | Network/infra layout covering ingress, VPC/subnets, Kubernetes clusters, managed data services, observability, and partner connectivity. |
| `deployment-pipeline.mmd` | CI/CD flow from developer commits through GitHub Actions, security gates, container registry, Argo CD GitOps, and observability/FinOps feedback. |
| `tenant-onboarding.mmd` | Flowchart describing the guided tenant onboarding process: provisioning, template pack cloning, identity setup, licensing, integrations, and readiness checklist. |
| `agentic-inspection-flow.mmd` | Sequence diagram illustrating the end-to-end inspection flow from capture through GPT-5 reasoning, guardrails, work management, and compliance evidence. |
| `template-pack-schema.mmd` | Class diagram of template pack, template, and assignment tables with tenant relationships, supporting vertical onboarding and overrides. |
| `rag-agent-workflow.mmd` | Detailed sequence diagram of the RAG + Agent workflow from edge capture through Temporal processing, GPT-5 reasoning, guardrails, and human approval queues. |
| `photogrammetry-pipeline.mmd` | Flowchart showing the photogrammetry processing pipeline from capture planning through processing, QA, and digital twin integration. |
| `turnaround-planning-workflow.mmd` | Workflow diagram for turnaround planning including scope import, scenario analysis, baseline generation, and integration with engineering/safety. |
| `turnaround-execution-workflow.mmd` | Execution workflow showing command center operations, safety management, logistics, and compliance during turnaround execution. |
| `cross-module-data-flow.mmd` | Data flow diagram showing how information moves between inspections, NDT, mechanical integrity, planning, and other modules. |
| `inspector-user-journey.mmd` | User journey map showing the complete field inspector workflow from pre-inspection through on-site capture to post-inspection activities. |

To preview locally:

```bash
# Example using the Mermaid CLI (https://github.com/mermaid-js/mermaid-cli)
npx @mermaid-js/mermaid-cli -i overall-architecture.mmd -o overall-architecture.svg
```

Feel free to add additional diagrams for other modules by following the same conventions.
