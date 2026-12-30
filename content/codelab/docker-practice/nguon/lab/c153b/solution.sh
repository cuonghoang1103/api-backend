#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c153b
services:
  cache:
    image: redis:8-alpine
    labels: {dkp.lab: c153b}
    pull_policy: never
    secrets: [db_pass]
    volumes: ["data:/data"]
  web:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c153b}
    pull_policy: never
secrets:
  db_pass:
    file: ./demo.txt
volumes:
  data:
    name: dkp-c153b-data
    labels: {dkp.lab: c153b}
networks:
  default:
    name: dkp-c153b-net
    labels: {dkp.lab: c153b}
END_FILE
