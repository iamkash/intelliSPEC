import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import {
  PREFERS_DARK_MEDIA_QUERY,
  THEME_STORAGE_COLOR_KEY,
  THEME_STORAGE_MODE_KEY,
} from "@/lib/theme-constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "intelliSPEC Platform",
  description:
    "Metadata-driven inspections, compliance, and AI-assisted operations for industrial assets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeInitializer = `
    (() => {
      try {
        const root = document.documentElement;
        const modeKey = "${THEME_STORAGE_MODE_KEY}";
        const colorKey = "${THEME_STORAGE_COLOR_KEY}";
        const storedMode = localStorage.getItem(modeKey);
        const prefersDark = window.matchMedia("${PREFERS_DARK_MEDIA_QUERY}").matches;
        const mode = storedMode === "light" || storedMode === "dark"
          ? storedMode
          : prefersDark ? "dark" : "light";

        if (mode === "dark") {
          root.classList.add("dark");
        } else {
          root.classList.remove("dark");
        }

        const storedColor = localStorage.getItem(colorKey);
        root.setAttribute("data-theme", storedColor ? storedColor : "default");
      } catch {}
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializer }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
