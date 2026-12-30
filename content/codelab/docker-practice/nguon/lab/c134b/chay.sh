#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi loi
chay 'od -c start.sh'
im 'bash cleanup.sh --yes || exit 1'
hoc
