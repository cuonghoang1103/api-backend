#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c153a
services:
  web:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c153a}
    pull_policy: never
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 5s
      rollback_config:
        parallelism: 1
networks:
  default:
    name: dkp-c153a-net
    labels: {dkp.lab: c153a}
END_FILE
