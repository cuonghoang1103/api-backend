#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c103a

services:
  migrate:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]
    command: node migrate.js
  api:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]
    depends_on:
      migrate:
        condition: service_completed_successfully
  worker:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]
    command: node worker.js
    depends_on:
      migrate:
        condition: service_completed_successfully

networks:
  default:
    labels: [dkp.lab=c103a]
YAML
docker compose up -d
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
docker compose logs
