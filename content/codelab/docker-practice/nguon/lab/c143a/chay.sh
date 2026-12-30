#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh; sleep 2'
khoi la
chay 'grep server_name proxy/home.conf'
chay 'curl -s -H "Host: vault.localhost" http://127.0.0.1:28143/'
chay 'curl -s -H "Host: 203.0.113.9" http://127.0.0.1:28143/'
chay 'curl -s -o /dev/null -w "%{http_code}\n" -H "Host: status.localhost" http://127.0.0.1:28143/'
im 'bash cleanup.sh --yes'
hoc
