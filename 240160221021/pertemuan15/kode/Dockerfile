# Pertemuan 15: tahap build dipisahkan dari runtime
FROM node:22-alpine AS build
WORKDIR /app
# python3, make, dan g++ dibutuhkan saat npm ci memasang better-sqlite3
RUN apk add --no-cache openssl python3 make g++
COPY package.json package-lock.json ./
RUN npm ci
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json tsconfig.build.json ./
COPY app.ts server.ts client.ts ./
COPY src ./src
RUN npx prisma generate && npm run build && mkdir -p data && chown node:node data

# Membuang devDependencies. Dibuat terpisah karena tahap build masih dipakai untuk migration
FROM build AS pangkas
RUN npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3008
COPY package.json ./
COPY --from=pangkas /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
RUN mkdir -p data && chown node:node data
USER node
EXPOSE 3008
# Liveness, bukan readiness, supaya gangguan database tidak memicu restart
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server.js"]
