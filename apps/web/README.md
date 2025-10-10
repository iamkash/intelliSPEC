# intelliSPEC Web Shell

This package hosts the Next.js web shell and shared-component workbench for the intelliSPEC platform. It ships with a Storybook-driven design system and visual-regression harness so UI changes stay deterministic across releases.

## Prerequisites

- Node.js 20 LTS
- pnpm ≥ 8

Install workspace dependencies from the repository root:

```bash
pnpm install
```

## Local Development

```bash
pnpm dev:web
```

The app runs at <http://localhost:3000>. Update files under `src/` and Next.js will hot reload automatically.

## Storybook Workflow

| Command | Purpose |
| ------- | ------- |
| `pnpm storybook:web` | Launch interactive Storybook at <http://127.0.0.1:6006>. All stories are wrapped in the shared `ThemeProvider` and Tailwind globals, so they render exactly as the app does. |
| `pnpm build:storybook:web` | Produce the static bundle in `apps/web/storybook-static/` (useful for publishing or debugging without the dev server). |
| `pnpm test:storybook:web` | Run the headless Storybook Test Runner, compare rendered stories against the baseline screenshots in `apps/web/__visual__/baseline`, and fail on pixel diffs. |
| `pnpm test:storybook:update:web` | Same as above but refreshes the visual baselines; use this after intentionally changing UI output. |

### Visual Snapshots

- Baseline images live in `apps/web/__visual__/baseline/`.
- When diffs occur, `apps/web/__visual__/diff/` is populated with:
  - `*.diff.png` — highlighted pixel differences.
  - `*.new.png` — the newly rendered screenshot.
- The `diff/` directory is git-ignored. Review the artifacts locally, accept changes via `pnpm test:storybook:update:web`, and commit the updated baselines.

### Authoring Stories

Stories reside alongside components (e.g., `src/components/ui/button.stories.tsx`). Follow the existing patterns:

```tsx
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: { children: "Click me" },
};

export default meta;
type Story = StoryObj<typeof Button>;
export const Primary: Story = {};
```

## Linting

```bash
pnpm lint:web
```

ESLint is configured via `apps/web/eslint.config.mjs` and ignores generated Storybook assets and visual snapshots.

## CI Expectations

The intelliSPEC pipeline runs (at minimum):

1. `pnpm lint:web`
2. `pnpm test:storybook:web`

Add any relevant baselines whenever you change component visuals so the regression gate stays green.
