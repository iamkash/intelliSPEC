import type { Preview } from "@storybook/react";
import React from "react";

import "../src/app/globals.css";
import { ThemeProvider } from "../src/components/theme-provider";

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <ThemeProvider initialMode="light" initialColor="default">
        <div className="min-h-screen w-full bg-background p-6 text-foreground">
          <div className="max-w-3xl">
            <Story />
          </div>
        </div>
      </ThemeProvider>
    ),
  ],
};

export default preview;
