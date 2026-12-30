#!/usr/bin/env bash
DON="dkp-c15b-api dkp-c15b-job"
source "$(dirname "$0")/../_chay.sh"
im "docker run -d --name dkp-c15b-api node:22-alpine node -e 'process.on(\"SIGTERM\",()=>console.log(\"SIGTERM received, closing\"));require(\"http\").createServer((q,r)=>r.end(\"ok\")).listen(8080,()=>console.log(\"listening on 8080\"))'"
sleep 3
khoi doc
chay 'time docker stop dkp-c15b-api'
chay 'docker logs dkp-c15b-api'
chay 'docker ps -a --filter name=dkp-c15b-api'
