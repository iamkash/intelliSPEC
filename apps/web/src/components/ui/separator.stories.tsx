import type { Meta, StoryObj } from "@storybook/react";
import React from "react";

import { Separator } from "./separator";

const meta: Meta<typeof Separator> = {
  title: "Components/Separator",
  component: Separator,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {
  render: () => (
    <div className="w-80 space-y-4 rounded-lg border p-4">
      <p className="text-sm font-medium text-muted-foreground">
        Inspection summary
      </p>
      <Separator />
      <p className="text-sm text-foreground">
        AI copilots flagged 3 anomalies ready for review.
      </p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-24 items-center justify-center gap-4 rounded-lg border p-4">
      <span className="text-sm font-medium">Plan</span>
      <Separator orientation="vertical" className="h-16" />
      <span className="text-sm font-medium">Execute</span>
      <Separator orientation="vertical" className="h-16" />
      <span className="text-sm font-medium">Report</span>
    </div>
  ),
};
