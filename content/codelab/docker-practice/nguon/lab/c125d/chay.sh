#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi symptom
chay "docker ps -a --filter name=dkp-c125d --format 'table {{.Names}}\t{{.Status}}'"
chay 'docker logs --tail 2 dkp-c125d-old'
im 'bash cleanup.sh --yes'
hoc
