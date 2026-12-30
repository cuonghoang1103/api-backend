#!/usr/bin/env bash
set -eu
cat > app/.devcontainer/devcontainer.json <<'TXT'
{
  "name": "bus-board",
  "image": "node:22-alpine",
  "runArgs": ["--name", "dkp-c131a-dev", "--label", "dkp.lab=c131a", "-p", "127.0.0.1:28131:3000"],
  "forwardPorts": [3000],
  "postCreateCommand": "node -v"
}
TXT
bash devup.sh
docker exec -d dkp-c131a-dev node index.js
sleep 1
curl -s http://127.0.0.1:28131
