#!/usr/bin/env bash
set -eu
awk '{ print } /TZ: Asia/ { print "      SEAT_KEY: ${SEAT_KEY:?set it in .env}" }' compose.yaml > moi.yaml && cat moi.yaml > compose.yaml && rm moi.yaml
docker compose up -d
sleep 2
docker compose logs --no-log-prefix tickets
