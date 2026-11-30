# Ratakata — multi-stage image for Google Cloud Run (Next.js standalone output).
# Demo database: SQLite created and seeded at build time (see DECISIONS.md). For production set
# DATABASE_URL to PostgreSQL (Cloud SQL) and switch the provider in prisma/schema.prisma.

# ---------- deps ----------
FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund

# ---------- build ----------
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL=file:/app/prisma/demo.db
# Create + seed the demo SQLite database, then build.
RUN npx prisma generate && npx prisma db push --skip-generate && npx tsx prisma/seed.ts
RUN npx next build

# ---------- run ----------
FROM node:22-bookworm-slim AS run
WORKDIR /app
# openssl for Prisma; DejaVu fonts so posters can draw text with sharp.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates fonts-dejavu-core && rm -rf /var/lib/apt/lists/* \
  && groupadd -r app && useradd -r -g app app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/prisma/demo.db
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
# Files read at runtime with fs (trend snapshot, knowledge index, demo fixtures, knowledge base).
COPY --from=build --chown=app:app /app/data ./data
COPY --from=build --chown=app:app /app/lib/data/knowledge ./lib/data/knowledge
COPY --from=build --chown=app:app /app/prisma ./prisma
USER app
EXPOSE 8080
CMD ["node", "server.js"]
