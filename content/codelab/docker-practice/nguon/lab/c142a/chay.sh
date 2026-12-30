#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'docker exec dkp-c142a-cache redis-cli ping'
chay 'docker exec dkp-c142a-cache redis-cli ttl plan'
im 'bash cleanup.sh --yes || exit 1'
hoc
