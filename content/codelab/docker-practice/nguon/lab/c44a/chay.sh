#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir cover plan base
cat > cover/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG VERSION=dev
ENV COLOR=blue
CMD ["env"]
DOCKER
docker build -q --build-arg VERSION=2.0 -t dkp-c44a:cover cover
cat > plan/Dockerfile <<'DOCKER'
ARG COLOR=blue
FROM alpine:3.20 AS draft
ARG COLOR
RUN echo "draft=$COLOR" | tee /draft.txt
FROM alpine:3.20
COPY --from=draft /draft.txt /draft.txt
RUN echo "final=$COLOR"
DOCKER
cat > base/Dockerfile <<'DOCKER'
ARG ALPINE=3.20
FROM alpine:${ALPINE}
ARG VERSION
RUN echo "version $VERSION" > /version.txt
CMD ["cat", "/version.txt"]
DOCKER
docker build -q --build-arg VERSION=1.4 -t dkp-c44a:base base
} >&2
khoi doc
chay 'cat cover/Dockerfile'
chay "docker run --rm -e VERSION=9.9 -e COLOR=red dkp-c44a:cover | grep -E 'VERSION|COLOR'"
chay "docker run --rm dkp-c44a:cover | grep -E 'VERSION|COLOR'"
khoi doan
chay "docker build --no-cache --progress=plain -t dkp-c44a:plan plan 2>&1 | grep -E '^#[0-9]+ [0-9.]+ '"
khoi xep
chay 'docker run --rm dkp-c44a:base'
im 'docker image rm dkp-c44a:cover dkp-c44a:plan dkp-c44a:base'
hoc
