#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay 'docker history node:22-alpine'
hoc
khoi nginx
chay 'docker history dkp-c12a:web'
