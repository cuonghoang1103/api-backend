#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
sleep 3
khoi doc
chay 'docker ps -a --filter name=dkp-c25a'
chay 'docker logs dkp-c25a-report'
chay "docker container inspect dkp-c25a-report --format 'RestartCount={{.RestartCount}}'"
im 'docker rm -f dkp-c25a-report'
hoc
