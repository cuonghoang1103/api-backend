#!/usr/bin/env bash
DON="dkp-c35b-preview"
DON_ANH="dkp-c35b:old"
source "$(dirname "$0")/../_chay.sh"
im 'docker build -q -t dkp-c35b:old .; docker run -d --name dkp-c35b-preview dkp-c35b:old sleep 1d'
sleep 2
khoi doc
chay 'docker images --filter reference=dkp-c35b'
chay 'docker image rm dkp-c35b:old'
chay 'docker ps --filter name=dkp-c35b'
