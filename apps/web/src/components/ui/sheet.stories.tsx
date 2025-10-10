import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

const SheetDemo = () => (
  <Sheet>
    <SheetTrigger asChild>
      <Button>Open inspection brief</Button>
    </SheetTrigger>
    <SheetContent side="right" className="sm:max-w-xl">
      <SheetHeader>
        <SheetTitle>Facility 42 — Aboveground API</SheetTitle>
        <SheetDescription>
          Quick summary of outstanding actions before tomorrow&apos;s route.
        </SheetDescription>
      </SheetHeader>
      <div className="mt-4 space-y-4 text-sm">
        <div>
          <p className="font-medium text-foreground">Prep checklist</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
            <li>Sync offline work packages for Units A/B.</li>
            <li>Ensure camera calibration kit is packed.</li>
            <li>Review AI anomaly deltas since last visit.</li>
          </ul>
        </div>
        <div>
          <p className="font-medium text-foreground">Escalations</p>
          <p className="mt-1 text-muted-foreground">
            Corrosion risk trending upward on exchanger 7B. Add metallurgy
            specialist to walkthrough.
          </p>
        </div>
      </div>
    </SheetContent>
  </Sheet>
);

const meta: Meta<typeof SheetDemo> = {
  title: "Components/Sheet",
  component: SheetDemo,
};

export default meta;

type Story = StoryObj<typeof SheetDemo>;

export const Default: Story = {};
