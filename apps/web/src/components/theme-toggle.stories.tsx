import type { Meta, StoryObj } from "@storybook/react";
import React from "react";

import { ThemeProvider } from "./theme-provider";
import { ThemeToggle } from "./theme-toggle";

const meta: Meta<typeof ThemeToggle> = {
  title: "Components/ThemeToggle",
  component: ThemeToggle,
  decorators: [
    (Story) => (
      <ThemeProvider initialMode="light" initialColor="default">
        <div className="flex min-h-[200px] items-center justify-center rounded-lg border bg-card p-6">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {};
