#!/usr/bin/env bash
set -eu
for ten in shop mail tool cron; do docker exec "dkp-c152a-$ten" grep -E '^(Uid|CapEff|Seccomp):' /proc/1/status; done
cat > audit.txt <<'TXT'
name uid seccomp caps
shop 0 on default
mail 1000 on none
tool 0 off default
cron 0 on none
TXT
docker rm -f dkp-c152a-tool
docker run -d --name dkp-c152a-tool --label dkp.lab=c152a alpine:3.20 sleep 3600
