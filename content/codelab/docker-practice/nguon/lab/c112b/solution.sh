#!/usr/bin/env bash
set -eu
sed 's/128m/64m/; /mem_limit:/a\
    memswap_limit: 64m\
    pids_limit: 32
' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c112b up -d --pull never --no-build
