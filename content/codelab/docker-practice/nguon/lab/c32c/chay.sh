#!/usr/bin/env bash
DON="dkp-c32c-web"
DON_ANH="dkp-c32c:app"
source "$(dirname "$0")/../_chay.sh"
im 'echo one > page.txt; docker build -q -t dkp-c32c:app .; docker run -d --name dkp-c32c-web dkp-c32c:app sleep 1d'
im 'echo two > page.txt; docker build -q -t dkp-c32c:app .'
sleep 2
khoi doc
chay 'docker ps --filter name=dkp-c32c'
chay 'docker images --filter reference=dkp-c32c'
chay 'docker exec dkp-c32c-web cat /page.txt'
