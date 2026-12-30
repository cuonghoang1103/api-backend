#!/usr/bin/env bash
DON="dkp-c34b-arm"
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay "docker image inspect alpine:3.20 --format '{{.Os}}/{{.Architecture}}'"
chay 'docker run --rm --pull=never --platform linux/arm64 --name dkp-c34b-arm alpine:3.20 uname -m'
chay 'echo $?'
