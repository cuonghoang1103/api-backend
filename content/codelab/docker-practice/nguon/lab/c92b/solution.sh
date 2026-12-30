#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c92b

services:
  worker:
    image: alpine:3.20
    labels: [dkp.lab=c92b]
    command: ["sleep", "1d"]
    restart: unless-stopped
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 64M

networks:
  default:
    labels: [dkp.lab=c92b]
YAML
docker compose up -d
docker inspect dkp-c92b-worker-1 -f '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}} {{.HostConfig.RestartPolicy.Name}}' > limits.txt
cat limits.txt
