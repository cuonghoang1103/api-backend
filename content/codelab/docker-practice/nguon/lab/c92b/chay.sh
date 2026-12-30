#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c92b
services:
  job:
    image: alpine:3.20
    labels: [dkp.lab=c92b]
    command: sleep 2 && echo done
networks:
  default:
    labels: [dkp.lab=c92b]
YAML
im 'docker compose up -d'
sleep 1
} >&2
khoi loi
chay 'grep command compose.yaml'
chay 'docker compose logs job'
chay "docker inspect dkp-c92b-job-1 -f '{{json .Config.Cmd}} {{.State.ExitCode}}'"
im 'docker compose down -t 1'
cd ..
hoc
