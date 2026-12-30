#!/usr/bin/env bash
set -eu
awk '
  /depends_on: \[migrate\]/ { print "    depends_on:"; print "      migrate: {condition: service_completed_successfully}"; next }
  /^  proxy:/ { s = "[front]" } /^  api:/ { s = "[front, back]" } /^  (migrate|db):/ { s = "[back]" }
  /^networks:/ { exit }
  { print }
  /^    image:/ { print "    networks: " s }' compose.yaml > moi.yaml
cat >> moi.yaml <<'YAML'
networks:
  front:
    labels: [dkp.lab=c162a]
  back:
    internal: true
    labels: [dkp.lab=c162a]
YAML
docker compose down -t 1
cat moi.yaml > compose.yaml; rm moi.yaml
docker compose up -d --wait
