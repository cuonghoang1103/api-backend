#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
im 'docker build -q --cache-to type=local,dest=cache-min,mode=min -t dkp-c54a:doc label'
im 'docker build -q --cache-to type=local,dest=cache-max,mode=max -t dkp-c54a:doc label'
khoi doc
chay 'cat label/Dockerfile'
chay 'ls cache-min cache-max'
chay 'du -sh cache-min cache-max'
im 'bash cleanup.sh --yes'
hoc
