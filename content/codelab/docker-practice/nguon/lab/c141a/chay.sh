#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'mkdir -p slides'
khoi chu
chay 'docker run --rm --name dkp-c141a-made --label dkp.lab=c141a -v "$PWD/slides:/w" alpine:3.20 sh -c "mkdir /w/out && echo page > /w/out/1.txt"'
chay 'ls -ln slides'
chay 'rm -r slides/out'
chay 'id -u'
im 'docker run --rm --name dkp-c141a-back --label dkp.lab=c141a -v "$PWD/slides:/w" alpine:3.20 rm -r /w/out'
hoc
