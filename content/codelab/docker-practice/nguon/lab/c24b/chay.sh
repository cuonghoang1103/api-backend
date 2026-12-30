#!/usr/bin/env bash
DON="dkp-c24b-db dkp-c24b-run1 dkp-c24b-run2"
DON_ANH="dkp-c24b:app"
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay 'docker run --name dkp-c24b-db postgres:16-alpine'
chay 'echo $?'
khoi thay
im 'docker build -q -t dkp-c24b:app .'
chay 'docker run --rm --name dkp-c24b-run1 dkp-c24b:app'
chay 'docker run --rm --name dkp-c24b-run2 dkp-c24b:app audit.js'
