#!/usr/bin/env bash
set -eu
cat > store/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY prices.txt /shop/
RUN sleep 3 && sort -k2 -n /shop/prices.txt > /shop/sorted.txt
COPY description.txt /shop/
CMD ["cat", "/shop/sorted.txt", "/shop/description.txt"]
DOCKER
docker build --label dkp.lab=c57a --progress=plain --no-cache -t dkp-c57a:ok store > cold.log 2>&1
docker build --label dkp.lab=c57a --progress=plain -t dkp-c57a:ok store > warm.log 2>&1
echo winter > store/description.txt
docker build --label dkp.lab=c57a --progress=plain -t dkp-c57a:ok store > edit.log 2>&1
grep -E '^#[0-9]+ (\[[0-9]|CACHED|DONE)' edit.log
docker run --rm dkp-c57a:ok
