#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay 'for x in sum snoop scribble crowd; do bash judge.sh $x.js; done'
im 'bash cleanup.sh --yes'
hoc
