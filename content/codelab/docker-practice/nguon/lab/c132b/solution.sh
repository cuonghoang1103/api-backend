#!/usr/bin/env bash
set -eu
docker compose logs --no-log-prefix fare
sed 's|"--inspect"|"--inspect=0.0.0.0:9229"|' compose.yaml > compose.new && cat compose.new > compose.yaml
docker compose up -d
sleep 1
curl -s http://127.0.0.1:28133/json/list
docker port dkp-c132b-fare-1
