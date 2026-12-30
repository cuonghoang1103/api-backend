#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi lai
chay 'cat shop/Dockerfile'
chay 'docker run --rm --name dkp-c151b-try --label dkp.lab=c151b dkp-c151b:shop'
chay "bash build.sh partner.txt 0902 2>&1 | grep -E 'RUN|CACHED'"
chay 'docker run --rm --name dkp-c151b-try --label dkp.lab=c151b dkp-c151b:shop'
im 'bash cleanup.sh --yes'
hoc
