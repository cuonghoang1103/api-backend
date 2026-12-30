#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c93a
services:
  source:
    image: alpine:3.20
    labels: {dkp.lab: c93a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sh", "-c", "while [ ! -f /go ]; do sleep 1; done; touch /data/ready; sleep 1d"]
    volumes: ["data:/data"]
    healthcheck:
      test: ["CMD", "test", "-f", "/data/ready"]
      interval: 1s
      timeout: 1s
      retries: 8
      start_period: 5s
  read:
    image: alpine:3.20
    labels: {dkp.lab: c93a}
    mem_limit: 64m
    cpus: 0.5
    depends_on: [source]
    volumes: ["data:/data"]
    command: ["sh", "-c", "if test -f /data/ready; then echo yes; else echo missing; fi"]
networks:
  default:
    name: dkp-c93a-net
    labels: {dkp.lab: c93a}
volumes:
  data:
    name: dkp-c93a-data
    labels: {dkp.lab: c93a}
YAML
docker compose -p dkp-c93a up -d --pull never --no-build
docker wait dkp-c93a-read-1
docker exec dkp-c93a-source-1 touch /go
for try in 1 2 3 4 5 6 7 8; do
  if [ "$(docker inspect dkp-c93a-source-1 -f '{{.State.Health.Status}}')" = healthy ]; then break; fi
  sleep 1
done
khoi doc
chay 'docker compose -p dkp-c93a config | grep -E '\''condition:|test:'\'''
chay 'docker compose -p dkp-c93a ps -a --format '\''{{.Service}} {{.State}} {{.Health}}'\'''
chay 'docker compose -p dkp-c93a logs --no-color read'
khoi doan
chay 'docker inspect dkp-c93a-source-1 -f '\''{{.State.Health.Status}}'\'''
chay 'docker inspect dkp-c93a-source-1 -f '\''{{.Config.Healthcheck.Interval}} {{.Config.Healthcheck.StartPeriod}}'\'''
im 'docker rm -f dkp-c93a-source-1 dkp-c93a-read-1'
im 'docker network rm dkp-c93a-net'
im 'docker volume rm dkp-c93a-data'
hoc
