#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi xanh
chay "docker build --no-cache --progress=plain --label dkp.lab=c161a -t dkp-c161a:api api 2>&1 | grep -E 'RUN sh|up to date'; echo \"exit code: \$?\""
chay 'docker run --rm --name dkp-c161a-try --label dkp.lab=c161a dkp-c161a:api'
im 'bash cleanup.sh --yes'
hoc
