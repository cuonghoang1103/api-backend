#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c101b
services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
  seed:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: echo wrote 1 demo order
networks:
  default:
    labels: [dkp.lab=c101b]
YAML
} >&2
khoi seed
chay 'docker compose config --services'
im 'docker compose up -d'
im 'sleep 1'
chay 'docker compose logs seed'
im 'docker compose down -t 1'
im "awk '{print} /echo wrote/{print \"    profiles: [demo]\"}' compose.yaml > moi && cat moi > compose.yaml"
khoi demo
chay 'docker compose config --services'
chay 'docker compose --profile demo config --services'
cd ..
hoc
