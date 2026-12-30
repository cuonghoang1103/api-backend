#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c131b
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c131b}
    pull_policy: never
    command: ["sleep", "infinity"]
    volumes: ["./:/work:ro"]
    depends_on:
      db: {condition: service_healthy}
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c131b}
    pull_policy: never
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1"]
networks:
  default:
    name: dkp-c131b-net
    labels: {dkp.lab: c131b}
END_FILE
