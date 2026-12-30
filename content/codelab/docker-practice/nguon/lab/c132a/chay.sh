#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
im 'mkdir -p src'
chay 'docker run --pull=never --label dkp.lab=c132a --name dkp-c132a-first --rm --network=none node:22-alpine ls /usr/local/lib/node_modules'
chay 'docker run --pull=never --label dkp.lab=c132a --name dkp-c132a-second --rm --network=none -v "$PWD/src":/usr/local/lib/node_modules:ro node:22-alpine ls /usr/local/lib/node_modules'
im 'bash cleanup.sh --yes || exit 1'
hoc
