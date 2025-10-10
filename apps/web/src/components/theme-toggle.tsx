"use client";

import { useEffect, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type ThemeColor } from "@/components/theme-provider";

type ThemeSwatch = {
  value: ThemeColor;
  label: string;
  swatch: string;
};

const THEME_COLORS: readonly ThemeSwatch[] = [
  { value: "default", label: "Navy (Default)", swatch: "#002060" },
  { value: "cobalt", label: "Cobalt", swatch: "#0070C0" },
  { value: "aqua", label: "Aqua", swatch: "#54BAA0" },
  { value: "red", label: "Red", swatch: "#dc2626" },
  { value: "rose", label: "Rose", swatch: "#e11d48" },
  { value: "orange", label: "Orange", swatch: "#ea580c" },
  { value: "green", label: "Green", swatch: "#16a34a" },
  { value: "blue", label: "Azure", swatch: "#2563eb" },
  { value: "yellow", label: "Amber", swatch: "#f59e0b" },
  { value: "violet", label: "Violet", swatch: "#7c3aed" },
] as const;

export const ThemeToggle = () => {
  const { mode, color, setMode, setColor } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by only rendering theme-dependent UI after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Render a safe default during SSR to avoid hydration mismatch
  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="relative rounded-full">
        <Sun className="h-4 w-4" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full">
          {mode === "light" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          {color !== "default" && (
            <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-primary ring-1 ring-background" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="flex items-center gap-2 text-xs">
          <Palette className="h-3.5 w-3.5" />
          Theme
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Mode
        </DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => setMode("light")}
          className="cursor-pointer"
        >
          <Sun className="mr-2 h-4 w-4" />
          <span>Light</span>
          {mode === "light" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setMode("dark")}
          className="cursor-pointer"
        >
          <Moon className="mr-2 h-4 w-4" />
          <span>Dark</span>
          {mode === "dark" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Color
        </DropdownMenuLabel>
        {THEME_COLORS.map((theme) => (
          <DropdownMenuItem
            key={theme.value}
            onClick={() => setColor(theme.value)}
            className="cursor-pointer"
          >
            <div
              className="mr-2 h-4 w-4 rounded-full border border-border"
              style={{ backgroundColor: theme.swatch }}
            />
            <span>{theme.label}</span>
            {color === theme.value && <Check className="ml-auto h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
