#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi build
chay 'tail -10 failed.txt'
khoi cause
chay "grep 'Error:' failed.txt"
khoi target
chay 'docker build --label dkp.lab=c124a -q --target build -t dkp-c124a:build report > /dev/null 2>&1; echo "exit code $?"'
chay 'docker build --label dkp.lab=c124a -q --target src -t dkp-c124a:src report > /dev/null 2>&1; echo "exit code $?"'
chay 'docker run --rm --name dkp-c124a-look --label dkp.lab=c124a dkp-c124a:src ls /app'
im 'bash cleanup.sh --yes'
hoc
