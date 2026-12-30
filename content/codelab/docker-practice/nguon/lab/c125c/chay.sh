#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh; sleep 1'
khoi symptom
chay 'docker compose logs --no-log-prefix ledger'
chay 'wc -l handover.txt'
im 'bash cleanup.sh --yes'
hoc
