#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c164b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c164b}
    pull_policy: never
    environment:
      TZ: Asia/Ho_Chi_Minh
      JWT_SECRET: ${JWT_SECRET:?required}
networks:
  default:
    name: dkp-c164b-net
    labels: {dkp.lab: c164b}
END_FILE
