#!/usr/bin/env bash
set -eu
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location /api/ { proxy_pass http://api:3000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c105a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c105a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập, máy thật phải có mật khẩu / practice only
      POSTGRES_DB: shop
      PGDATA: /var/lib/postgresql/data/main
    volumes: ["data:/var/lib/postgresql/data"]
    networks: [back]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "shop"]
      interval: 1s
      timeout: 3s
      retries: 40
  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c105a]
    command: redis-server --appendonly yes --maxmemory 32mb --maxmemory-policy noeviction
    volumes: ["jobs:/data"]
    networks: [back]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -q PONG"]
      interval: 1s
      timeout: 3s
      retries: 40
  migrate:
    image: dkp-c105a:v1
    labels: [dkp.lab=c105a]
    command: node app.js migrate
    networks: [back]
    depends_on:
      db: { condition: service_healthy }
  worker:
    image: dkp-c105a:v1
    labels: [dkp.lab=c105a]
    command: node app.js worker
    init: true
    networks: [back]
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }
  api:
    image: dkp-c105a:v1
    labels: [dkp.lab=c105a]
    init: true
    networks: [front, back]
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
      interval: 1s
      timeout: 5s
      retries: 40
  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c105a]
    ports: ["127.0.0.1:28105:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
    depends_on:
      api: { condition: service_healthy }

networks:
  front:
    labels: [dkp.lab=c105a]
  back:
    internal: true
    labels: [dkp.lab=c105a]

volumes:
  data:
    labels: [dkp.lab=c105a]
  jobs:
    labels: [dkp.lab=c105a]
YAML
docker compose up -d --wait
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
curl -s http://127.0.0.1:28105/api/health
curl -s -X POST http://127.0.0.1:28105/api/tickets
sleep 2
curl -s http://127.0.0.1:28105/api/tickets
