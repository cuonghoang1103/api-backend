#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"

khoi loi
mkdir probe && cd probe
echo "rate=3" > tax.conf
chay 'docker run --label dkp.lab=c71b --name dkp-c71b-tax --rm -v "$PWD/tax.ini:/tax.ini" nginx:1.27-alpine sh -c '\''test -d /tax.ini && echo directory'\'''
chay 'test -d tax.ini && echo directory'
cd ..
hoc
