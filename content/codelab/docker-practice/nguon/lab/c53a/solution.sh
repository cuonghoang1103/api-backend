#!/usr/bin/env bash
set -eu
cat > packs/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY fetch.sh list.txt /
RUN --mount=type=cache,id=dkp-c53a,target=/cache sh /fetch.sh
CMD ["ls", "/lib-app"]
DOCKER
docker build --label dkp.lab=c53a -t dkp-c53a:ok packs
echo redis >> packs/list.txt
docker build --label dkp.lab=c53a --progress=plain -t dkp-c53a:ok packs
docker run --rm dkp-c53a:ok
