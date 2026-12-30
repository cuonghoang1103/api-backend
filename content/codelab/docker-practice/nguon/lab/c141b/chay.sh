#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh; source ./tools.sh'
khoi loi
chay 'source ./tools.sh; node22 card.js "An Nhien" "Bao Long"'
chay 'source ./tools.sh; printf "12\n30\n" | node22 sum.js; echo "exit code: $?"'
im 'bash cleanup.sh --yes'
hoc
