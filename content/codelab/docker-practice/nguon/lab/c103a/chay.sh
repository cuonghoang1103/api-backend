#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
{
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
} >&2
khoi roles
chay "docker inspect dkp-c103a-migrate-1 dkp-c103a-api-1 dkp-c103a-worker-1 -f '{{slice .Image 0 19}}  {{join .Config.Cmd \" \"}}'"
{
sed "s/node migrate.js/sh -c 'echo column price is missing; exit 1'/; s/^    image: dkp-c103a:one/&\n    environment: [RELEASE=v2]/" compose.yaml > moi && cat moi > compose.yaml
} >&2
khoi gate
chay 'docker compose up -d 2>&1 | tail -1'
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'"
im 'bash cleanup.sh --yes'
hoc
