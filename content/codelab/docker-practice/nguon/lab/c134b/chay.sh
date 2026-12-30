#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay 'bash checkout.sh'
chay 'head -1 team/print.sh | od -c'
chay 'head -1 laptop-win/print.sh | od -c'
im 'bash cleanup.sh --yes; rm -rf team laptop-win'
hoc
