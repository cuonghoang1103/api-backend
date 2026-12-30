#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'docker run --pull=never --label dkp.lab=c141a --name dkp-c141a-tty --rm --network=none -it alpine:3.20 true </dev/null'
im 'bash cleanup.sh --yes || exit 1'
hoc
