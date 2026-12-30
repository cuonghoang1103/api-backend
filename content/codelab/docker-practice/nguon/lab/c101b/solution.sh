#!/usr/bin/env bash
set -eu
awk '/^  api:/{n="front, back"} /^  store:/{n="back"} /^  web:/{n="front"} /^    networks:/{print "    networks: [" n "]"; next} {print}' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c101b up -d --pull never --no-build
