FROM node:20-bullseye AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.1 --activate

WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps/metadata-registry-service ./apps/metadata-registry-service

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @intellispec/metadata-registry build
RUN pnpm --filter @intellispec/metadata-registry-service build
RUN pnpm --filter @intellispec/metadata-registry-service deploy --prod /out

FROM node:20-bullseye AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=base /out /app
EXPOSE 3000

CMD ["node", "dist/main.js"]
