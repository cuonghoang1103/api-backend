#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi bundle
chay "docker run --rm -e NEXT_PUBLIC_API_URL=https://new.example dkp-c104a:old sh -c 'echo \$NEXT_PUBLIC_API_URL; cat .next/static/page.js'"
khoi files
chay 'ls shop shop/public'
chay 'docker run --rm dkp-c104a:old ls -A /app /app/.next'
im 'bash cleanup.sh --yes'
hoc
