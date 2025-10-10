import type { Meta, StoryObj } from "@storybook/react";
import {
  Home,
  Layers,
  LifeBuoy,
  LineChart,
  MessageSquare,
  Settings,
} from "lucide-react";
import React from "react";

import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "./sidebar";
import { Input } from "./input";

const NAV_ITEMS = [
  { label: "Mission Control", icon: Home },
  { label: "Workstreams", icon: Layers },
  { label: "AI Pipelines", icon: LineChart },
  { label: "Collaborators", icon: MessageSquare },
  { label: "Operational Risk", icon: LifeBuoy },
  { label: "Settings", icon: Settings },
] as const;

const SLICE_CONFIDENCE = [
  { title: "Inspection slice 1", confidence: 0.92 },
  { title: "Inspection slice 2", confidence: 0.88 },
  { title: "Inspection slice 3", confidence: 0.81 },
] as const;

const SidebarDemo = () => (
  <SidebarProvider className="bg-muted/20">
    <Sidebar className="border-r">
      <SidebarHeader>
        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="font-semibold text-foreground">intelliSPEC</p>
          <p className="text-muted-foreground">
            Industrial intelligence mission control.
          </p>
        </div>
        <Input placeholder="Search modules" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton>
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Pilot readiness</p>
          Inspectors on route 7B are 92% complete.
        </div>
      </SidebarFooter>
    </Sidebar>
    <SidebarInset>
      <header className="flex h-12 items-center gap-2 border-b bg-background px-4">
        <SidebarTrigger />
        <SidebarSeparator orientation="vertical" className="h-5" />
        <span className="text-sm font-medium">Operational overview</span>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            Invite teammate
          </Button>
          <Badge variant="secondary">Beta</Badge>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto bg-muted/10 p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SLICE_CONFIDENCE.map((slice) => (
            <Card key={slice.title} className="shadow-sm">
              <CardHeader>
                <CardTitle>{slice.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Offline sync healthy. No conflicts detected.</p>
                <p>AI anomaly confidence: {slice.confidence.toFixed(2)}</p>
                <Button variant="outline" size="sm">
                  Review
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
);

const meta: Meta<typeof SidebarDemo> = {
  title: "Components/Sidebar",
  component: SidebarDemo,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof SidebarDemo>;

export const Default: Story = {};
