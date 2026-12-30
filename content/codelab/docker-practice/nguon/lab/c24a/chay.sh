#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
sleep 1
khoi doc
chay 'cat vars.txt'
chay 'docker exec dkp-c24a-app printenv MODE'
im 'docker rm -f dkp-c24a-app'
hoc
khoi tam
chay 'docker exec -e MODE=review dkp-c24a-app2 printenv MODE'
chay 'docker exec dkp-c24a-app2 printenv MODE'
