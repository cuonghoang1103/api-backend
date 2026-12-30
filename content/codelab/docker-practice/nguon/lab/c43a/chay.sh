#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c43a -t dkp-c43a:ok ctx >&2 || exit 1
khoi doc
chay 'docker image inspect dkp-c43a:ok --format '\''{{json .Config.Cmd}} {{json .Config.Env}}'\''' || exit 1
chay 'docker run --rm --pull=never --name dkp-c43a-run --label dkp.lab=c43a -e SHIFT=late dkp-c43a:ok' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
