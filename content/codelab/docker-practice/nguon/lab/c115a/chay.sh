#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi data
chay "docker volume ls --filter dangling=true --filter label=dkp.lab=c115a"
im 'bash cleanup.sh --yes'
hoc
