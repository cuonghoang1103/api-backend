#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c144b
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c144b}
    pull_policy: never
    models: [llm]
models:
  llm:
    model: ai/smollm2
networks:
  default:
    name: dkp-c144b-net
    labels: {dkp.lab: c144b}
END_FILE
