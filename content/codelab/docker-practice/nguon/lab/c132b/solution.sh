#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c132b
services:
  app:
    image: node:22-alpine
    labels: {dkp.lab: c132b}
    pull_policy: never
    command: ["node", "--inspect=0.0.0.0:9229", "server.js"]
    working_dir: /app
    volumes: ["./server.js:/app/server.js:ro"]
    ports: ["127.0.0.1:28132:9229"]
networks:
  default:
    name: dkp-c132b-net
    labels: {dkp.lab: c132b}
END_FILE
