#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi loi
chay 'JWT_SECRET=demo docker compose --project-name dkp-c164b -f compose.yaml config'
im 'bash cleanup.sh --yes || exit 1'
hoc
