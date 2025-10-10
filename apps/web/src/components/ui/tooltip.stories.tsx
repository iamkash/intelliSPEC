import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

const TooltipDemo = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Hover for guidance</Button>
      </TooltipTrigger>
      <TooltipContent>
        AI copilots auto-tag anomalies with confidence scores.
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

const meta: Meta<typeof TooltipDemo> = {
  title: "Components/Tooltip",
  component: TooltipDemo,
};

export default meta;

type Story = StoryObj<typeof TooltipDemo>;

export const Default: Story = {};
