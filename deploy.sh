#!/usr/bin/env bash
# Production deploy for UDIISA (backend + webfrontend + admin)
# Used by GitHub Actions and for manual deploys on the VPS.
set -euo pipefail

APP_ROOT="${APP_ROOT:-/var/www/udiisa-website}"
BACKEND_NAME="${BACKEND_NAME:-udiisa-backend}"
BRANCH="${DEPLOY_BRANCH:-main}"

echo "==> Starting deployment..."
cd "$APP_ROOT"

echo "==> Syncing $BRANCH..."
git fetch --prune origin "$BRANCH"
git reset --hard "origin/$BRANCH"

echo "==> Backend..."
cd "$APP_ROOT/backend"
npm ci --omit=dev
if pm2 describe "$BACKEND_NAME" >/dev/null 2>&1; then
  pm2 restart "$BACKEND_NAME" --update-env
else
  NODE_ENV=production pm2 start server.js --name "$BACKEND_NAME"
fi
pm2 save

echo "==> Building webfrontend (production)..."
cd "$APP_ROOT/webfrontend"
npm ci
npm run build

echo "==> Building admin (production)..."
cd "$APP_ROOT/admin"
npm ci
npm run build

echo "==> Nginx..."
nginx -t
systemctl reload nginx

echo "==> Health checks..."
curl -sf http://localhost:5000/api/health && echo " Backend OK" || { echo "Backend health check failed"; exit 1; }
curl -sI -o /dev/null -w "%{http_code}" --max-time 10 https://udisports.in/ | grep -q 200 && echo "Website OK" || echo "Warning: website returned non-200"
curl -sI -o /dev/null -w "%{http_code}" --max-time 10 https://udisports.in/admin/ | grep -qE '200|301' && echo "Admin OK" || echo "Warning: admin returned non-200"

echo "==> Deployment completed successfully."
