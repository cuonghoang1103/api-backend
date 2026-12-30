#!/usr/bin/env bash
set -eu
sed 's|process.exit(0)|server.close()|g' server.js > edited
cat edited > server.js
sed 's|period: 1s|period: 5s|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c114b up -d --pull never --no-build --force-recreate
for i in {1..20}; do
  if docker compose --project-name dkp-c114b exec -T api node -e "require('net').connect(3000,'127.0.0.1',()=>process.exit(0))" 2>/dev/null; then break; fi
  sleep 1
done
bash probe.sh
