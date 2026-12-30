#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c144a
services:
  ollama:
    image: ollama/ollama:0.34.3
    labels: {dkp.lab: c144a}
    pull_policy: never
    ports: ["127.0.0.1:28144:11434"]
    volumes: ["models:/root/.ollama"]
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
volumes:
  models:
    name: dkp-c144a-models
    labels: {dkp.lab: c144a}
networks:
  default:
    name: dkp-c144a-net
    labels: {dkp.lab: c144a}
END_FILE
