#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
sed 's/RELEASE: 1.20, MASK: 0750/RELEASE: "1.20", MASK: "0750"/' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c92a config
docker compose -p dkp-c92a up -d --pull never --no-build
docker exec dkp-c92a-tool-1 printenv RELEASE MASK > values.txt
