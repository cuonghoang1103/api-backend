#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi size
chay "docker ps -a --size --filter name=dkp-c113a --format 'table {{.Names}}\t{{.Size}}'"
chay 'docker logs dkp-c113a-old | wc -c'
im 'bash cleanup.sh --yes'
hoc
