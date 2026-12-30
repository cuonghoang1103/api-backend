#!/usr/bin/env bash
DON_ANH="dkp-c33a:1.0"
source "$(dirname "$0")/../_chay.sh"
im 'docker tag alpine:3.20 dkp-c33a:1.0'
khoi doc
chay 'docker images --filter reference=dkp-c33a'
chay "docker image inspect dkp-c33a:1.0 --format '{{json .RepoDigests}}'"
im 'docker image rm dkp-c33a:1.0'
hoc
