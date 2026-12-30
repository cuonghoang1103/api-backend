#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
bash solution.sh >&2 || exit 1
khoi doc
chay 'docker run --rm --pull=never --name dkp-c64a-run --label dkp.lab=c64a --cap-drop=ALL --security-opt no-new-privileges dkp-c64a:ok' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
