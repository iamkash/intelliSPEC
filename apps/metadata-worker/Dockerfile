FROM node:20-bullseye AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.1 --activate

WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps/metadata-worker ./apps/metadata-worker

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @intellispec/workflows build
RUN pnpm --filter @intellispec/metadata-worker build
RUN pnpm --filter @intellispec/metadata-worker deploy --prod /out

FROM node:20-bullseye AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=base /out /app

CMD ["node", "dist/worker.js"]
