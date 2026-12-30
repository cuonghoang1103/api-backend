#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c102a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c102a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập, máy thật phải có mật khẩu / practice only
      POSTGRES_DB: stock
      PGDATA: /var/lib/postgresql/data/main
    volumes:
      - data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/01.sql:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "stock"]
      interval: 1s
      timeout: 3s
      retries: 30

volumes:
  data:
    labels: [dkp.lab=c102a]

networks:
  default:
    labels: [dkp.lab=c102a]
YAML
docker compose up -d --wait
docker compose exec -T db psql -U postgres -d stock -c 'INSERT INTO shelf VALUES (42)'
docker compose down
docker compose up -d --wait
docker compose exec -T db psql -U postgres -d stock -c 'SELECT id FROM shelf'
