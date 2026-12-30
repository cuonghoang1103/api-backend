#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi symptom
chay "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28125/report"
chay 'cat release.txt'
im 'bash cleanup.sh --yes'
hoc
