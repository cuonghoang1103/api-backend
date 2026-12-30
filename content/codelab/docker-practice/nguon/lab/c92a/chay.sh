#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c92a
services:
  web:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c92a]
    ports: ["127.0.0.1:28321:80"]
    environment:
      ZIP: 0755
      RATE: 1.50
      CODE: "0755"
YAML
} >&2
khoi doc
chay 'grep ports compose.yaml'
chay "docker compose config | sed -n '/ports:/,/protocol/p'"
khoi doan
chay "docker compose config | sed -n '/environment:/,/ZIP/p'"
cd ..
hoc
