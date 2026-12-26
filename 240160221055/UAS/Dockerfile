# Stage 1: Build TypeScript & Generate Prisma Client
FROM node:22-slim AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma
COPY prisma7.config.ts ./
COPY app.ts server.ts client.ts openapi.yaml ./
COPY src ./src

ARG DATABASE_URL="file:./dev.db"
ENV DATABASE_URL=${DATABASE_URL}

RUN npx prisma generate --config ./prisma7.config.ts
RUN DATABASE_URL="file:/app/prisma/initial.db" npx prisma migrate deploy --config ./prisma7.config.ts
RUN npm run build
RUN npm prune --omit=dev

# Stage 2: Production Runtime
FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_URL=file:/app/data/perpustakaan.db
ENV LOG_LEVEL=info
ENV BATAS_TUTUP_MS=10000

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs appuser \
  && mkdir -p /app/data \
  && chown -R appuser:nodejs /app/data

COPY --from=builder --chown=appuser:nodejs /app/package*.json ./
COPY --from=builder --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:nodejs /app/dist ./dist
COPY --from=builder --chown=appuser:nodejs /app/prisma ./prisma
COPY --from=builder --chown=appuser:nodejs /app/openapi.yaml ./openapi.yaml

USER appuser
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "mkdir -p /app/data && ([ -f /app/data/perpustakaan.db ] || cp /app/prisma/initial.db /app/data/perpustakaan.db) && exec node dist/server.js"]
