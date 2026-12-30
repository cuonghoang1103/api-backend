#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
bash solution.sh >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker image inspect dkp-c44a:ok --format '\''{{json .Config.Env}}'\''' || exit 1
chay 'docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a -e DISPLAY=hall dkp-c44a:ok' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
