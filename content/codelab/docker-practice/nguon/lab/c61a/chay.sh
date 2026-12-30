#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
bash solution.sh >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker build --progress=plain --label dkp.lab=c61a -t dkp-c61a:ok --no-cache ctx' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
