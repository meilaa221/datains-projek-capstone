#!/usr/bin/env bash
# Dipasang di VM staging sebagai /opt/datains-staging/deploy-staging.sh.
# Dipanggil GitHub Actions setiap merge/push ke branch staging.
set -euo pipefail

cd /opt/datains-staging/app
git fetch origin staging
git checkout staging
git pull --ff-only origin staging

# docker-compose.prod.yml membaca env_file: .env.production di dalam folder BE.
cp /opt/datains-staging/env.staging BE/.env.production
cd BE
docker compose -p datains-staging -f docker-compose.prod.yml --env-file .env.production up -d --build
docker image prune -f
docker compose -p datains-staging -f docker-compose.prod.yml --env-file .env.production ps
