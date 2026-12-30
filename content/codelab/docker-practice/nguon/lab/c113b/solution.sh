#!/usr/bin/env bash
set -eu
awk '/^    networks:/{print "    logging:"; print "      driver: local"; print "      options: {max-size: \"2m\", max-file: \"3\"}"} {print}' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c113b up -d --pull never --no-build
docker logs dkp-c113b-sync-1 --tail 1
