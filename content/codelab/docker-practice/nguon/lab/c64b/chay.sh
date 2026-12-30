#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
khoi doan
chay "docker run --rm --name dkp-c64b-port --user 10001 --cap-drop=ALL alpine:3.20 sh -c 'nc -l -p 80 & sleep 1; id -u; netstat -lnt | tail -1'"
im 'bash setup.sh'
khoi hong
chay 'docker run --rm --read-only dkp-c64b:ok'
im 'bash cleanup.sh --yes'
hoc
