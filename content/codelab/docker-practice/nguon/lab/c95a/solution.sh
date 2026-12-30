#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker compose -p dkp-c95a -f compose.yaml -f prod.yaml config
sed 's/ports: /ports: !override /' prod.yaml > next.yaml
mv next.yaml prod.yaml
docker compose -p dkp-c95a -f compose.yaml -f prod.yaml config > review.yaml
