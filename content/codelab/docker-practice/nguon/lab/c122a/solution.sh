#!/usr/bin/env bash
set -eu
docker inspect dkp-c122a-old -f '{{.State.Status}} {{.State.ExitCode}}'
head -1 send.sh | od -c
tr -d '\r' < send.sh > send.lf
cat send.lf > send.sh
docker run --name dkp-c122a-fixed --label dkp.lab=c122a -v "$PWD/send.sh:/send.sh:ro" alpine:3.20 /send.sh
