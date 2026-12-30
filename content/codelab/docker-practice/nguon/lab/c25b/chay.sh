#!/usr/bin/env bash
DON="dkp-c25b-report"
source "$(dirname "$0")/../_chay.sh"
im "docker run --name dkp-c25b-report --memory 128m node:22-alpine node -e 'const a=[];for(;;)a.push(Buffer.alloc(8e6,1))'"
khoi doc
chay 'docker ps -a --filter name=dkp-c25b'
chay 'docker logs dkp-c25b-report'
chay "docker container inspect dkp-c25b-report --format '{{json .State}}'"
chay "docker container inspect dkp-c25b-report --format '{{.HostConfig.Memory}}'"
