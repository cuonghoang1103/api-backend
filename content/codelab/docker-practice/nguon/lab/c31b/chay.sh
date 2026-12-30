#!/usr/bin/env bash
DON="dkp-c31b-cache"
DON_ANH="dkp-c31b:v2"
source "$(dirname "$0")/../_chay.sh"
im 'docker tag redis:7-alpine dkp-c31b:v2'
khoi doc
chay 'docker images --filter reference=dkp-c31b'
chay 'docker run -d --pull=never --name dkp-c31b-cache dkp-c31b'
