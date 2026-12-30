#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi doc
chay 'cat mini/Dockerfile'
chay 'docker run --rm dkp-c62a:old'
chay 'docker run --rm --name dkp-c62a-ldd alpine:3.20 ldd /bin/busybox'
im 'bash cleanup.sh --yes'
hoc
