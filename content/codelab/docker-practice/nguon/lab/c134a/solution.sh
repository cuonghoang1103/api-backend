#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c134a
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c134a}
    pull_policy: never
    volumes: ["./src:/app:ro", "libs:/app/cache"]
networks:
  default:
    name: dkp-c134a-net
    labels: {dkp.lab: c134a}
volumes:
  libs:
    name: dkp-c134a-libs
    labels: {dkp.lab: c134a}
END_FILE
