#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker build --progress=plain --label dkp.lab=c55a -t dkp-c55a:ok --check ctx'
[ "$_ma" -ne 0 ] || exit 1
chay 'echo $?' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
