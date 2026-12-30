#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi loi
chay 'docker compose --project-name dkp-c162b -f compose.yaml -f prod.yaml config'
im 'bash cleanup.sh --yes || exit 1'
hoc
