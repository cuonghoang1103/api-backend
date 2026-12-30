#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi dut
chay 'cat roll.sh'
chay 'bash watch.sh 2'
im 'bash cleanup.sh --yes'
hoc
