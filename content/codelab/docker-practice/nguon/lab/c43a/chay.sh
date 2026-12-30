#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir ticket meter
printf 'FROM alpine:3.20\nENV QUEUE=A\nCMD ["echo", "queue $QUEUE"]\n' > ticket/Dockerfile
docker build -q -t dkp-c43a:ticket ticket
printf 'FROM alpine:3.20\nENTRYPOINT echo daily\nCMD ["weekly"]\n' > meter/Dockerfile
docker build -q -t dkp-c43a:meter meter
} >&2
khoi doc
chay 'cat ticket/Dockerfile'
chay 'docker run --rm -e QUEUE=B dkp-c43a:ticket'
chay 'docker run --rm -e QUEUE=B dkp-c43a:ticket env | grep QUEUE'
khoi doan
chay 'docker run --rm dkp-c43a:meter monthly'
chay "docker image inspect dkp-c43a:meter --format '{{json .Config.Entrypoint}} {{json .Config.Cmd}}'"
im 'docker image rm dkp-c43a:ticket dkp-c43a:meter'
hoc
