#!/usr/bin/env bash
DON="dkp-c11b-export"
source "$(dirname "$0")/../_chay.sh"
khoi doc
im "docker run -d --name dkp-c11b-export node:22-alpine node -e 'require(\"fs\").readFileSync(\"/data/orders.json\")'"
sleep 3
chay 'docker ps -a --filter name=dkp-c11b'
chay 'docker logs dkp-c11b-export'
