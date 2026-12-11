#!/usr/bin/env bash
# اجرا فقط بار اول — دریافت گواهی SSL اولیه
set -euo pipefail

DOMAIN="koshino.example.com"
EMAIL="admin@example.com"
STAGING=0   # بعد از تست موفق روی staging، 0 کنید

cd "$(dirname "$0")/../.."

# 1) ساخت dummy cert تا Nginx بالا بیاید
if [ ! -f "deploy/certbot/conf/live/$DOMAIN/fullchain.pem" ]; then
  echo "### Creating dummy certificate..."
  mkdir -p "deploy/certbot/conf/live/$DOMAIN"
  docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
    openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
    -keyout '/etc/letsencrypt/live/$DOMAIN/privkey.pem' \
    -out '/etc/letsencrypt/live/$DOMAIN/fullchain.pem' \
    -subj '/CN=localhost'" certbot
fi

# 2) بالا آمدن Nginx
echo "### Starting nginx..."
docker compose -f docker-compose.prod.yml up -d nginx

# 3) حذف dummy cert
echo "### Removing dummy certificate..."
docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
  rm -rf /etc/letsencrypt/live/$DOMAIN && \
  rm -rf /etc/letsencrypt/archive/$DOMAIN && \
  rm -rf /etc/letsencrypt/renewal/$DOMAIN.conf" certbot

# 4) دریافت گواهی واقعی
STAGING_FLAG=""
[ "$STAGING" = "1" ] && STAGING_FLAG="--staging"

docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
  certbot certonly --webroot -w /var/www/certbot \
  $STAGING_FLAG \
  --email $EMAIL \
  -d $DOMAIN \
  --agree-tos --no-eff-email --force-renewal" certbot

# 5) ری‌لود Nginx
docker compose -f docker-compose.prod.yml exec nginx nginx -s reload

echo "✅ Done. Now run: docker compose -f docker-compose.prod.yml up -d"