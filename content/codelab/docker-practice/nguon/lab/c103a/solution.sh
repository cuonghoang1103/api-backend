#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c103a
services:
  api:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
    depends_on:
      migrate: {condition: service_completed_successfully}
  worker:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
    command: [node, worker.js]
    depends_on:
      migrate: {condition: service_completed_successfully}
  migrate:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
    command: [node, migrate.js]
networks:
  front:
    name: dkp-c103a-front
    labels: {dkp.lab: c103a}
END_FILE
docker compose --project-name dkp-c103a up -d --pull never --no-build --wait
