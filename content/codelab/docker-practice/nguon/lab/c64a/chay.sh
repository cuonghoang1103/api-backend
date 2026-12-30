#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi doc
chay 'docker run --rm dkp-c64a:old'
chay 'docker run --rm --cap-drop=ALL dkp-c64a:old'
im 'bash cleanup.sh --yes'
hoc
