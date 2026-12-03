FROM node:24.23.0-alpine AS node
FROM 1password/op:2.43.0 AS onepassword

# Builder stage - build Next.js app with native modules for Alpine
FROM node:24.23.0-alpine AS builder

RUN apk add --no-cache libc6-compat python3 make g++
RUN corepack enable pnpm

WORKDIR /build

# Copy web app source
COPY web/package.json web/pnpm-lock.yaml web/pnpm-workspace.yaml web/next.config.ts ./
COPY web/prisma ./prisma
COPY web/prisma.config.ts ./prisma.config.ts

# Install dependencies (scripts needed for native modules like better-sqlite3)
RUN pnpm install --frozen-lockfile

# Copy rest of source files
COPY web/ ./

# Build the app (better-sqlite3 will be compiled for Alpine here)
ENV NEXT_TELEMETRY_DISABLED=1
RUN OP_DB_URL=1 pnpm build

FROM ghcr.io/home-assistant/base:3.24

COPY --from=node /usr/lib /usr/lib
COPY --from=node /usr/local/share /usr/local/share
COPY --from=node /usr/local/lib /usr/local/lib
COPY --from=node /usr/local/include /usr/local/include
COPY --from=node /usr/local/bin /usr/local/bin

COPY --from=onepassword /usr/local/bin /usr/local/bin

RUN apk add --no-cache libc6-compat
RUN npm i -g npm
RUN corepack enable pnpm

# Copy data for add-on
COPY run.sh /
RUN chmod a+x /run.sh

ENV PORT=8000
ENV NEXT_TELEMETRY_DISABLED=1
# ENV NODE_ENV production

WORKDIR /app

# Copy migration sub-app for running Prisma migrations
COPY migration/package.json /migration/
COPY migration/pnpm-lock.yaml /migration/
COPY migration/pnpm-workspace.yaml /migration/
COPY web/prisma.config.ts /migration/prisma.config.ts
RUN cd /migration && pnpm install --frozen-lockfile --prod

# Copy pre-built Next.js artifacts from builder stage (standalone already includes minimal node_modules)
COPY --from=builder /build/.next/standalone ./
COPY --from=builder /build/public ./public
COPY --from=builder /build/.next/static ./.next/static
COPY --from=builder /build/prisma ./prisma
COPY web/prisma.config.ts ./
COPY web/messages ./messages

LABEL \
  org.opencontainers.image.title="1Password for Home Assistant" \
  org.opencontainers.image.description="Sync your secrets from 1password" \
  org.opencontainers.image.source="https://github.com/Borales/hassio-addons" \
  org.opencontainers.image.licenses="MIT License"

EXPOSE $PORT
CMD ["/run.sh"]
