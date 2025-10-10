import type { Meta, StoryObj } from "@storybook/react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";
import { Button } from "./button";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Inspection readiness</CardTitle>
        <CardDescription>
          Summaries pulled from Temporal workflows and asset telemetry.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Assets synced</span>
          <span className="font-medium text-foreground">142 / 142</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">AI recommendations</span>
          <span className="font-medium text-foreground">92% adoption</span>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button size="sm">View details</Button>
      </CardFooter>
    </Card>
  ),
};
