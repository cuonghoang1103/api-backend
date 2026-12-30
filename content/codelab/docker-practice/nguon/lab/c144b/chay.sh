#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay 'docker compose run --rm -T app'
im 'bash cleanup.sh --yes'
hoc
