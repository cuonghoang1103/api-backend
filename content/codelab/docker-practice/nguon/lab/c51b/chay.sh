#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir report
echo "b" > report/list.txt; echo "page 1" > report/footer.txt
cat > report/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG STAMP
COPY list.txt /list.txt
RUN sort /list.txt > /sorted.txt
COPY footer.txt /footer.txt
DOCKER
docker build -q --build-arg STAMP=monday$RANDOM -t dkp-c51b:report report
} >&2
khoi doan
chay "docker build --progress=plain --build-arg STAMP=t$RANDOM -t dkp-c51b:report report 2>&1 | grep -E '^#[0-9]+ (\[[0-9]|CACHED|DONE)'"
im 'docker image rm dkp-c51b:report'
hoc
