# ============================================================
# STAGE 1: SOURCE
# Menyiapkan file aplikasi dan konfigurasi build.
# ============================================================
FROM node:22-slim AS source

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma
COPY prisma7.config.ts ./
COPY app.ts server.ts client.ts openapi.yaml ./
COPY src ./src

ARG DATABASE_URL="file:./dev.db"
ENV DATABASE_URL=${DATABASE_URL}


# ============================================================
# STAGE 2: BEFORE PRUNE
# Image pembanding dengan seluruh dependencies.
# ============================================================
FROM source AS before-prune

RUN npm ci \
    && npx prisma generate --config ./prisma7.config.ts \
    && npm run build


# ============================================================
# STAGE 3: AFTER PRUNE
# Image pembanding setelah devDependencies dihapus.
# ============================================================
FROM source AS after-prune

RUN npm ci \
    && npx prisma generate --config ./prisma7.config.ts \
    && npm run build \
    && npm prune --omit=dev


# ============================================================
# STAGE 4: PRODUCTION RUNTIME
# Hanya membawa file yang diperlukan untuk menjalankan API.
# ============================================================
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV LOG_LEVEL=info
ENV BATAS_TUTUP_MS=10000

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs appuser

COPY --from=after-prune --chown=appuser:nodejs /app/package*.json ./
COPY --from=after-prune --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=after-prune --chown=appuser:nodejs /app/dist ./dist
COPY --from=after-prune --chown=appuser:nodejs /app/prisma ./prisma
COPY --from=after-prune --chown=appuser:nodejs /app/openapi.yaml ./openapi.yaml

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]