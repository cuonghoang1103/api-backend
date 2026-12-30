#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
sleep 3
khoi doc
chay 'docker ps --filter name=dkp-c21a'
chay 'curl -sS http://127.0.0.1:28211/'
chay 'docker exec dkp-c21a-shop grep "^ *listen" /etc/nginx/conf.d/default.conf'
im 'docker rm -f dkp-c21a-shop'
hoc
