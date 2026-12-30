#!/usr/bin/env bash
DON="dkp-c34a-cpu"
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay 'uname -m'
chay 'docker run --rm --name dkp-c34a-cpu alpine:3.20 uname -m'
chay "docker image inspect alpine:3.20 --format '{{.Os}}/{{.Architecture}}'"
im 'bash setup.sh'
khoi hong
chay 'cat hello.sh'
chay 'docker logs dkp-c34a-hello'
chay "docker container inspect dkp-c34a-hello --format '{{.State.ExitCode}}'"
im 'docker rm -f dkp-c34a-hello'
hoc
