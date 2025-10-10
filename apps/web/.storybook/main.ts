import type { StorybookConfig } from "@storybook/react-webpack5";
import path from "path";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  staticDirs: ["../public"],
  typescript: {
    check: false,
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
  webpackFinal: async (config) => {
    // Support for path aliases (Next.js @ imports)
    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "@": path.resolve(__dirname, "../src"),
      };
      
      // Add extensions
      config.resolve.extensions = [...(config.resolve.extensions || []), ".ts", ".tsx"];
    }

    // Ensure TypeScript files are handled correctly
    config.module = config.module || {};
    config.module.rules = config.module.rules || [];
    
    // Filter out the default CSS rules
    config.module.rules = config.module.rules.filter((rule) => {
      if (rule && typeof rule === "object" && rule.test instanceof RegExp) {
        // Remove any CSS-related rules
        return !rule.test.test("test.css");
      }
      return true;
    });

    // Add our custom rule for CSS with PostCSS (for Tailwind)
    config.module.rules.unshift({
      test: /\.css$/,
      use: [
        {
          loader: require.resolve("style-loader"),
        },
        {
          loader: require.resolve("css-loader"),
          options: {
            importLoaders: 1,
          },
        },
        {
          loader: require.resolve("postcss-loader"),
          options: {
            postcssOptions: {
              plugins: [
                require.resolve("tailwindcss"),
                require.resolve("autoprefixer"),
              ],
            },
          },
        },
      ],
    });
    
    // Add rule for TypeScript
    config.module.rules.push({
      test: /\.(ts|tsx)$/,
      use: [
        {
          loader: require.resolve("babel-loader"),
          options: {
            presets: [
              require.resolve("@babel/preset-env"),
              [require.resolve("@babel/preset-react"), { runtime: "automatic" }],
              require.resolve("@babel/preset-typescript"),
            ],
          },
        },
      ],
    });

    return config;
  },
};

export default config;
