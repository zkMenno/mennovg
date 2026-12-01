# Multi-stage Arm64/AMD64 static container for Menno's personal site (AppInfra / Hetzner VPS)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
COPY --from=builder /app/dist /srv
RUN printf ':80 {\n  root * /srv\n  encode zstd gzip\n  file_server\n  try_files {path} /index.html\n}\n' > /etc/caddy/Caddyfile
EXPOSE 80
