#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi before
chay 'bash probe.sh'
im 'bash cleanup.sh --yes'
hoc
