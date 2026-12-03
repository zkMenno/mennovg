# Multi-stage Arm64/AMD64 container for Menno's personal site + /admin server (AppInfra / Hetzner VPS)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DIST_DIR=/app/dist
ENV DATA_DIR=/data
COPY --from=builder /app/dist /app/dist
COPY server /app/server
RUN mkdir -p /data/uploads && chown -R node:node /app /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server/index.mjs"]
