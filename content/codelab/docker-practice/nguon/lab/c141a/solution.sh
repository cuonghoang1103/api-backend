#!/usr/bin/env bash
set -eu
cat > sort.sh <<'TXT'
cd "wedding guests"
docker run --rm --name dkp-c141a-sort --label dkp.lab=c141a -u "$(id -u):$(id -g)" -v "$PWD:/w" -w /w alpine:3.20 sort -u guests.txt -o seated.txt
TXT
docker rm -f dkp-c141a-sort 2>/dev/null || true
bash sort.sh < /dev/null
