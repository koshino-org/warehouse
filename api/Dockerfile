# api/Dockerfile
# ---------- Stage 1: builder ----------
FROM node:22-alpine AS builder

WORKDIR /app

# Install OpenSSL (Prisma needs it)
RUN apk add --no-cache openssl

# Copy package files
COPY package*.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./

# Install all deps (including devDeps for build)
RUN npm ci

# Generate Prisma Client
RUN npx prisma generate

# Copy source
COPY . .

# Build
RUN npm run build

# ---------- Stage 2: runner ----------
FROM node:22-alpine AS runner

WORKDIR /app

RUN apk add --no-cache openssl curl tini

# Create non-root user
RUN addgroup -S nodejs -g 1001 && adduser -S nestjs -u 1001 -G nodejs

ENV NODE_ENV=production

# Copy only production files
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nestjs:nodejs /app/prisma.config.ts ./
COPY --from=builder --chown=nestjs:nodejs /app/src/generated ./src/generated

USER nestjs

EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:4000/api/v1/health || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/main.js"]