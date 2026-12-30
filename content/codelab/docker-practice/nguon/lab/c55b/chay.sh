#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"

hoc

khoi parallel
cat > ctx/Dockerfile <<'DOCKERFILE'
FROM alpine:3.20 AS a
RUN sleep 3 && touch /a
FROM alpine:3.20 AS b
RUN sleep 3 && touch /b
FROM alpine:3.20
COPY --from=a /a /a
COPY --from=b /b /b
DOCKERFILE
chay 'cat ctx/Dockerfile' || exit 1
chay 'time docker build --progress=plain --label dkp.lab=c55b -t dkp-c55b:ok --no-cache ctx' || exit 1
