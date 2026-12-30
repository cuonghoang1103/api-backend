#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi state
chay "docker ps -a --filter name=dkp-c121a --format 'table {{.Names}}\t{{.Status}}'"
chay 'docker logs dkp-c121a-tally | wc -c'
im 'bash cleanup.sh --yes'
hoc
