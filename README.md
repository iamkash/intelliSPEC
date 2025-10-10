# intelliSPEC

Enterprise platform for industrial inspection, safety, compliance, and asset integrity management.

## 🚀 Development Workflow

This project follows **Trunk-Based Development** practices. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd intelliSPEC

# Always pull latest changes before starting work
git pull origin main

# Make your changes
# ...

# Commit frequently with descriptive messages
git add .
git commit -m "feat: your feature description"

# Push to main (for small changes)
git push origin main
```

### Key Principles

- ✅ **Commit to main frequently** (at least daily)
- ✅ **Keep changes small and focused**
- ✅ **Use feature flags** for incomplete features
- ✅ **Pull from main often** to stay synchronized
- ❌ **No long-lived branches** (> 2 days)
- ❌ **Never break the build** on main

## 📁 Project Structure

```
intelliSPEC/
├── docs/                           # Project documentation
│   ├── diagrams/                   # Architecture & workflow diagrams (Mermaid)
│   ├── legal/                      # Legal documents (MSA, privacy policy)
│   ├── modules/                    # Module-specific documentation
│   └── plans/                      # Development plans & user stories
├── .gitignore                      # Git ignore rules
├── CONTRIBUTING.md                 # Trunk-based development guidelines
└── README.md                       # This file
```

## 📚 Documentation

### Modules
- [Inspections](./docs/modules/inspections.md)
- [Safety](./docs/modules/safety.md)
- [Mechanical Integrity](./docs/modules/mechanical-integrity.md)
- [NDT (Non-Destructive Testing)](./docs/modules/ndt.md)
- [Turnaround Planning](./docs/modules/turnaround-planning.md)
- [Turnaround Execution](./docs/modules/turnaround-execution.md)
- [Compliance](./docs/modules/compliance.md)
- [Photogrammetry](./docs/modules/photogrammetry.md)
- [Digital Twin 3D](./docs/modules/digital-twin-3d.md)
- [Asset Inventory & Rental Tracking](./docs/modules/asset-inventory-rental-tracking.md)

### Development Plans
- [Technology & Tool Stack](./docs/plans/technology-tool-stack.md)
- [Executive Plan](./docs/executive-plan.md)

### Diagrams
- [Overall Architecture](./docs/diagrams/overall-architecture.svg)
- [Agentic Inspection Flow](./docs/diagrams/agentic-inspection-flow.svg)
- [RAG Agent Workflow](./docs/diagrams/rag-agent-workflow.svg)
- [Network Topology](./docs/diagrams/network-topology.svg)
- [Deployment Pipeline](./docs/diagrams/deployment-pipeline.svg)
- [And more...](./docs/diagrams/)

## 🏗️ Architecture

intelliSPEC is built on a modern, scalable architecture:

- **Frontend**: React 18+ with TypeScript, metadata-driven UI framework
- **Backend**: Node.js/Express with MongoDB
- **AI/ML**: OpenAI GPT-4o, GPT-5, RAG (Retrieval-Augmented Generation)
- **Infrastructure**: Azure Cloud, containerized deployments
- **Methodology**: Trunk-Based Development, CI/CD automation

See [Technology & Tool Stack](./docs/plans/technology-tool-stack.md) for complete details.

## 🤝 Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before making any changes. We follow trunk-based development practices to maintain code quality and enable rapid delivery.

## 📄 License

Proprietary - All rights reserved. See legal documentation in [docs/legal/](./docs/legal/).

## 📞 Contact

For questions or support, please contact the development team.

---

**Note**: This repository follows trunk-based development. Keep the main branch stable and deployable at all times.

