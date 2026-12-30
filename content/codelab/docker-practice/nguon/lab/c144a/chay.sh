#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
khoi gpu
chay 'docker run --rm --name dkp-c144a-gpu --label dkp.lab=c144a --gpus all alpine:3.20 true; echo "exit code: $?"'
chay "docker info --format '{{range \$ten, \$x := .Runtimes}}{{\$ten}} {{end}}'"
