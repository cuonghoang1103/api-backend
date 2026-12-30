#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'END_FILE'
name: dkp-c152b
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c152b}
    pull_policy: never
    user: "1000:1000"
    cap_drop: [ALL]
    read_only: true
    security_opt: ["no-new-privileges:true"]
networks:
  default:
    name: dkp-c152b-net
    labels: {dkp.lab: c152b}
END_FILE
