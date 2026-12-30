#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi byte
chay 'bash pod.sh 2>&1 | grep -o "FATAL.*"'
chay "awk '/password:/ {print \$2}' secret.yaml | base64 -d | od -c"
chay 'printf %s demo-only | od -c'
im 'bash cleanup.sh --yes'
hoc
