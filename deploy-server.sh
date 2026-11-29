#!/usr/bin/env bash
# Dipasang di VM sebagai /opt/datains/deploy.sh. Dipanggil GitHub Actions setiap push ke main.
set -euo pipefail
cd /opt/datains/app
git pull --ff-only
cp /opt/datains/env.production BE/.env.production
cd BE
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
docker image prune -f
docker compose -f docker-compose.prod.yml --env-file .env.production ps
