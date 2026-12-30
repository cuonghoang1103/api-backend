#!/usr/bin/env bash
set -eu
docker compose exec api env | grep -E '^(APP_VERSION|UPLOAD_MASK|PORT)='
cat > compose.yaml <<'YAML'
name: dkp-c92a

services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c92a]
    command: ["sleep", "1d"]
    environment:
      APP_VERSION: "1.10"
      UPLOAD_MASK: "0027"
      PORT: "3000"

networks:
  default:
    labels: [dkp.lab=c92a]
YAML
docker compose config | grep -A 4 environment
docker compose up -d
docker compose exec api env | grep -E '^(APP_VERSION|UPLOAD_MASK|PORT)='
