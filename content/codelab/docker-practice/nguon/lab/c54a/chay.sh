#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
khoi doc
chay 'docker build --progress=plain --label dkp.lab=c54a -t dkp-c54a:ok --cache-to type=local,dest=dkp-c54a-cache,mode=max ctx' || exit 1
chay 'ls dkp-c54a-cache' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
