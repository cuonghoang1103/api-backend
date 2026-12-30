#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi tin
chay 'cat deploy.sh'
chay 'bash deploy.sh v3 2>/dev/null; echo "exit code: $?"'
im 'sleep 4'
chay 'curl -s -m 5 http://127.0.0.1:28165/seats; echo "curl exit code: $?"'
chay 'cat .env'
im 'bash cleanup.sh --yes'
hoc
