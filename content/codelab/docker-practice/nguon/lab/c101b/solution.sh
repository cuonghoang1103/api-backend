#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c101b

services:
  web:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [front]
  api:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [front, back]
  store:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [back]

networks:
  front:
    labels: [dkp.lab=c101b]
  back:
    internal: true
    labels: [dkp.lab=c101b]
YAML
docker compose up -d
docker compose exec -T api ping -c 1 store
docker compose exec -T web ping -c 1 store || echo 'web cannot find the store, as planned'
