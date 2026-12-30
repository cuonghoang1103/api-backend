#!/usr/bin/env bash
DON="dkp-c22b-worker"
source "$(dirname "$0")/../_chay.sh"
im 'docker run -d --name dkp-c22b-worker --memory 128m alpine:3.20 sleep 1d; sleep 2; docker kill dkp-c22b-worker; docker wait dkp-c22b-worker'
khoi doc
chay 'docker ps -a --filter name=dkp-c22b'
chay 'docker logs dkp-c22b-worker'
chay "docker container inspect dkp-c22b-worker --format 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}'"
