#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'cat compose.yaml'
im 'bash cleanup.sh --yes || exit 1'
hoc
