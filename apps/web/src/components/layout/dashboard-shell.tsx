"use client";

import Link from "next/link";
import {
  Home,
  Layers,
  LifeBuoy,
  LineChart,
  MessageSquare,
  Settings,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
  SidebarTrigger,
} from "@/components/ui/sidebar";

type DashboardShellProps = {
  children: React.ReactNode;
  title?: string;
};

const NAV_ITEMS = [
  { label: "Mission Control", href: "#", icon: Home },
  { label: "Workstreams", href: "#", icon: Layers },
  { label: "AI Pipelines", href: "#", icon: LineChart },
  { label: "Collaborators", href: "/conversation", icon: MessageSquare },
  { label: "Operational Risk", href: "#", icon: LifeBuoy },
  { label: "Settings", href: "#", icon: Settings },
];

export const DashboardShell = ({
  children,
  title = "Operational Overview",
}: DashboardShellProps) => {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-primary/10 text-sidebar-primary-foreground">
                    <span className="font-semibold text-primary">iS</span>
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">intelliSPEC</span>
                    <span className="truncate text-xs text-muted-foreground">
                      Industrial intelligence
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton asChild tooltip={item.label}>
                      <Link href={item.href}>
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="group-data-[collapsible=icon]:hidden">
          <div className="rounded-lg border border-dashed bg-muted/50 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Pilot readiness KPI</p>
            <p className="mt-1.5 leading-snug">
              Track asset integrity metrics, AI drift, and compliance posture.
            </p>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden lg:inline-flex"
            >
              Schedule briefing
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-3 md:p-4">
          {children}
        </main>

        <footer className="flex h-10 shrink-0 items-center justify-between border-t px-4 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} intelliSPEC Platform</span>
          <div className="flex items-center gap-3">
            <Link href="#" className="hover:text-foreground">
              Status
            </Link>
            <Link href="#" className="hover:text-foreground">
              Compliance
            </Link>
            <Link href="#" className="hover:text-foreground">
              Releases
            </Link>
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
};
