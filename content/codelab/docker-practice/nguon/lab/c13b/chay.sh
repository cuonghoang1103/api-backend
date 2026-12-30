#!/usr/bin/env bash
DON="dkp-c13b-night dkp-c13b-job dkp-c13b-tmp dkp-c13b-bg"
source "$(dirname "$0")/../_chay.sh"
khoi missing
chay 'docker run --name dkp-c13b-night alpine:3.20 node report.js'
chay 'echo $?'
khoi perm
chay "docker run --name dkp-c13b-job alpine:3.20 sh -c 'echo \"echo hi\" > /job.sh; /job.sh'"
chay 'echo $?'
khoi removed
chay "docker run --rm --name dkp-c13b-tmp alpine:3.20 sh -c 'echo \"order 1042 does not match\"; exit 2'"
chay 'echo $?'
chay 'docker ps -a --filter name=dkp-c13b-tmp'
chay 'docker logs dkp-c13b-tmp'
khoi con
chay "docker run -d --name dkp-c13b-bg alpine:3.20 sh -c 'sleep 60 & echo started'"
sleep 3
chay 'docker ps -a --filter name=dkp-c13b-bg'
chay 'docker logs dkp-c13b-bg'
