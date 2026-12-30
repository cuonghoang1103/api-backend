#!/usr/bin/env bash
set -eu
cat > price/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY prices.txt /shop/
RUN sleep 2 && sort /shop/prices.txt > /shop/sorted.txt
COPY notes.txt /shop/
CMD ["cat", "/shop/sorted.txt", "/shop/notes.txt"]
DOCKER
docker build --label dkp.lab=c52a -t dkp-c52a:ok price
echo "sale on Friday" > price/notes.txt
docker build --label dkp.lab=c52a --progress=plain -t dkp-c52a:ok price
docker run --rm dkp-c52a:ok
