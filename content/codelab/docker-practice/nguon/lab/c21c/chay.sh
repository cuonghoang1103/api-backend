#!/usr/bin/env bash
DON="dkp-c21c-api"
source "$(dirname "$0")/../_chay.sh"
im "docker run -d --name dkp-c21c-api -p 127.0.0.1:28214:8080 node:22-alpine node -e 'require(\"http\").createServer((q,r)=>r.end(\"ok\\n\")).listen(8080,\"127.0.0.1\",()=>console.log(\"listening on http://127.0.0.1:8080\"))'"
sleep 3
khoi doc
chay 'docker ps --filter name=dkp-c21c'
chay 'docker logs dkp-c21c-api'
chay 'docker exec dkp-c21c-api wget -qO- http://127.0.0.1:8080'
chay 'curl -sS http://127.0.0.1:28214/'
