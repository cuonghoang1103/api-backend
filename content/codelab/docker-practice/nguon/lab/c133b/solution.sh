#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c133b
services:
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c133b}
    pull_policy: never
    environment: {POSTGRES_PASSWORD: demo}
    tmpfs: ["/var/lib/postgresql/data:size=96m"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
      interval: 1s
      timeout: 2s
      retries: 15
networks:
  default:
    name: dkp-c133b-net
    labels: {dkp.lab: c133b}
END_FILE
