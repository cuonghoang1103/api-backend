#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi symptom
chay 'docker logs dkp-c122b-old'
chay "docker inspect dkp-c122b-old -f '{{.State.Status}} {{.State.ExitCode}}'"
chay 'ls -dF rate*'
im 'bash cleanup.sh --yes; rmdir rate.txt'
hoc
