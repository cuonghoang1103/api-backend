#!/usr/bin/env bash
DON="dkp-c24a-app"
source "$(dirname "$0")/../_chay.sh"
im "echo 'MODE=\"demo\"' > vars.txt"
khoi doc
chay 'cat vars.txt'
chay 'docker run -d --name dkp-c24a-app --env-file vars.txt alpine:3.20 sleep 1d'
sleep 1
chay 'docker exec dkp-c24a-app printenv MODE'
im 'docker rm -f dkp-c24a-app; rm vars.txt'
hoc
khoi tam
chay 'docker exec -e MODE=review dkp-c24a-app2 printenv MODE'
chay 'docker exec dkp-c24a-app2 printenv MODE'
