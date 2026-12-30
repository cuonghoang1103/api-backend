#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c91a

services:
  web:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c91a]
    ports:
      - "127.0.0.1:28311:80"
    volumes:
      - menu:/menu
  helper:
    image: alpine:3.20
    labels: [dkp.lab=c91a]
    command: ["sleep", "1d"]
    environment:
      SHOP_URL: http://web

volumes:
  menu:
    labels: [dkp.lab=c91a]

networks:
  default:
    labels: [dkp.lab=c91a]
YAML
docker compose config -q
docker compose up -d
docker compose ps -a
docker compose exec helper sh -c 'wget -qO- "$SHOP_URL"' | grep title
