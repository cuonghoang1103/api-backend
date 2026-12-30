#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi doan
chay 'docker images dkp-c63b:heavy'
chay "docker image inspect dkp-c63b:heavy --format '{{.Size}}'"
im 'bash cleanup.sh --yes'
hoc
