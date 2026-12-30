#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c102b

services:
  queue:
    image: redis:8-alpine
    labels: [dkp.lab=c102b]
    command: redis-server --maxmemory 32mb
    mem_limit: 128m
    volumes: ["data:/data"]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -q PONG"]
      interval: 1s
      retries: 20

volumes:
  data:
    labels: [dkp.lab=c102b]

networks:
  default:
    labels: [dkp.lab=c102b]
YAML
docker compose up -d --wait
docker compose exec -T queue redis-cli eval "for i=1,30000 do redis.call('set','thumb:'..i,string.rep('x',1000)) end" 0
} >&2
khoi policy
chay 'docker compose exec queue redis-cli set thumb:30001 new'
chay 'docker compose exec queue redis-cli config get maxmemory maxmemory-policy'
im 'docker compose exec -T queue redis-cli config set maxmemory-policy allkeys-lru'
khoi lru
chay 'docker compose exec queue redis-cli set thumb:30001 new'
chay 'docker compose exec queue redis-cli dbsize'
im 'docker compose down -v -t 1'
cd ..
hoc
