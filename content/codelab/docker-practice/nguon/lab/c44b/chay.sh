#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"

hoc

khoi scope
cat > ctx/Dockerfile <<'DOCKERFILE'
ARG ED=blue
FROM alpine:3.20 AS draft
ARG ED
RUN echo "$ED" > /draft
FROM alpine:3.20
COPY --from=draft /draft /draft
RUN echo "final=$ED"
DOCKERFILE
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker build --progress=plain --label dkp.lab=c44b -t dkp-c44b:ok --no-cache ctx' || exit 1
