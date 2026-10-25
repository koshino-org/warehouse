#!/usr/bin/env bash
# Backup روزانه‌ی PostgreSQL + فایل‌های .env
set -euo pipefail

BACKUP_DIR="./backups"
DATE=$(date +%Y-%m-%d_%H%M%S)
KEEP_DAYS=14

mkdir -p "$BACKUP_DIR"

# Backup DB
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Backup envs
tar czf "$BACKUP_DIR/env_$DATE.tar.gz" \
  api/.env.production .env.production 2>/dev/null || true

# Cleanup old backups
find "$BACKUP_DIR" -name "*.gz" -mtime +$KEEP_DAYS -delete

echo "✅ Backups saved to $BACKUP_DIR"