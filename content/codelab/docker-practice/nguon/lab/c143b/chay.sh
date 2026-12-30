#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi trong
chay 'tar tzf book.tgz | sort'
im 'docker run --rm --name dkp-c143b-load --label dkp.lab=c143b -v dkp-c143b-new:/data -v "$PWD:/backup:ro" alpine:3.20 tar xzf /backup/book.tgz -C /data'
chay 'bash open.sh'
im 'bash cleanup.sh --yes'
hoc
