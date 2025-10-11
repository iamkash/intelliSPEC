# intelliSPEC Web Application Dockerfile
FROM node:20-bullseye AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.1 --activate

WORKDIR /workspace

# Copy workspace configuration
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps/web ./apps/web

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build application
WORKDIR /workspace/apps/web
RUN pnpm build

# Production stage
FROM node:20-bullseye-slim AS runner
ENV NODE_ENV=production
WORKDIR /app

# Copy built application
COPY --from=base /workspace/apps/web/.next/standalone ./
COPY --from=base /workspace/apps/web/.next/static ./.next/static
COPY --from=base /workspace/apps/web/public ./public

# Expose port
EXPOSE 3000

# Set environment variables
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start server
CMD ["node", "server.js"]

