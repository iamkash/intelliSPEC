import type { Meta, StoryObj } from "@storybook/react";

import { Skeleton } from "./skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const CardPlaceholder: Story = {
  render: () => (
    <div className="w-80 rounded-lg border p-4">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-5/6" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <div className="mt-6 flex gap-2">
        <Skeleton className="h-9 w-24 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
    </div>
  ),
};

export const CompactBadge: Story = {
  render: () => <Skeleton className="h-6 w-16 rounded-full" />,
};
