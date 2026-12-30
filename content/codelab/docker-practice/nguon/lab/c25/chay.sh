#!/usr/bin/env bash
DON="dkp-c25-sick"
source "$(dirname "$0")/../_chay.sh"
hoc
khoi benh
im "docker run -d --name dkp-c25-sick --restart on-failure --health-cmd 'exit 1' --health-interval 1s --health-retries 2 alpine:3.20 sleep 1d"
sleep 5
chay 'docker ps --filter name=dkp-c25-sick'
chay "docker container inspect dkp-c25-sick --format 'RestartCount={{.RestartCount}}'"
