#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c94a
services:
  web:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c94a]
    env_file: [./web.env]
    ports: ["127.0.0.1:${HTTP_PORT}:80"]
    environment:
      A: "${COLOR:-blue}"
      B: "${COLOR-blue}"
YAML
echo HTTP_PORT=28341 > web.env
} >&2
khoi doc
chay 'cat web.env'
chay 'grep -E "env_file|ports" compose.yaml'
chay "docker compose config 2>&1 | grep -oE 'The .*string|HTTP_PORT: .*|published: .*'"
khoi doan
chay "COLOR= HTTP_PORT=28341 docker compose config | grep -E ' [AB]: '"
chay "HTTP_PORT=28341 docker compose config | grep -E ' [AB]: '"
cd ..
hoc
