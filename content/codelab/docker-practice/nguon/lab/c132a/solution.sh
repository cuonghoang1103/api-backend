#!/usr/bin/env bash
set -eu
docker compose logs --no-log-prefix --tail 12 api
cat > compose.yaml <<'YAML'
name: dkp-c132a

services:
  api:
    image: dkp-c132a:dev
    labels: [dkp.lab=c132a]
    init: true
    command: ["node", "--watch", "src/server.js"]
    ports: ["127.0.0.1:28132:3000"]
    volumes:
      - ./pool:/app
      - /app/node_modules   # che lại đúng chỗ thư viện / covers the libraries' folder again

networks:
  default:
    labels: [dkp.lab=c132a]
YAML
docker compose up -d
sleep 2
curl -s http://127.0.0.1:28132
echo "module.exports = 'Swim ticket: 45'" > pool/src/price.js
sleep 2
curl -s http://127.0.0.1:28132
