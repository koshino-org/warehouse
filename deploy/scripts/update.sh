#!/usr/bin/env bash
# Deploy جدید: pull → rebuild → migrate → restart
set -euo pipefail

cd "$(dirname "$0")/../.."

echo "### Pulling latest code..."
git pull origin main

echo "### Building images..."
docker compose -f docker-compose.prod.yml build

echo "### Running migrations..."
docker compose -f docker-compose.prod.yml run --rm api npx prisma migrate deploy

echo "### Restarting services..."
docker compose -f docker-compose.prod.yml up -d

echo "### Cleaning old images..."
docker image prune -f

echo "✅ Deploy complete"