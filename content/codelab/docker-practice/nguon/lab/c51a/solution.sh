#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:one ctx
touch ctx/list
docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:one ctx
chmod 755 ctx/list
docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:two ctx
docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:one
docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:two
