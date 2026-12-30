#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c162a
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    networks: [front, back]
    depends_on:
      migrate: {condition: service_completed_successfully}
  migrate:
    image: node:22-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    command: ["node", "migrate.js"]
    networks: [back]
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    networks: [back]
networks:
  front:
    name: dkp-c162a-front
    labels: {dkp.lab: c162a}
  back:
    name: dkp-c162a-back
    internal: true
    labels: {dkp.lab: c162a}
END_FILE
