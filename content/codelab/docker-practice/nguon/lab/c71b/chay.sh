#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir probe && cd probe
echo 'rate = 8' > tax.conf
} >&2
khoi loi
chay 'ls -F'
chay 'docker run --rm --name dkp-c71b-tax -v "$PWD/tax.ini:/tax.ini" nginx:1.27-alpine cat /tax.ini'
chay 'ls -F'
cd ..
hoc
