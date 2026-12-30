#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
DON="dkp-c111a-sync dkp-c111a-loop"
im "docker run -d --name dkp-c111a-sync --label dkp.lab=c111a --restart on-failure:3 alpine:3.20 sh -c 'exit 7'"
im "docker run -d --name dkp-c111a-loop --label dkp.lab=c111a --restart on-failure:5 alpine:3.20 sh -c 'echo no config file; exit 1'"
im 'sleep 7'
khoi cap
chay "docker inspect dkp-c111a-sync -f 'RestartCount={{.RestartCount}} Status={{.State.Status}} ExitCode={{.State.ExitCode}}'"
khoi time
chay 'docker logs -t dkp-c111a-loop | cut -c 12-23,31-'
im 'docker rm -f dkp-c111a-sync dkp-c111a-loop'
hoc
