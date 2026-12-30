#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi loi
chay 'cat .dockerignore'
khoi them
im 'printf "%s\n" "const NEXT_PUBLIC_API_URL = \"/api/v1\"" > browser.js'
chay 'NEXT_PUBLIC_API_URL=/api/v2 printenv NEXT_PUBLIC_API_URL'
chay 'cat browser.js'
im 'bash cleanup.sh --yes || exit 1'
hoc
