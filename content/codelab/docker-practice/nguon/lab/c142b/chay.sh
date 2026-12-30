#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi mucluc
chay 'docker exec -i dkp-c142b-db pg_restore --list < night.dump | grep -v "^;"'
im 'docker exec -i dkp-c142b-db pg_restore -U postgres -d flowers -t prices < night.dump'
khoi thieu
chay "docker exec dkp-c142b-db psql -U postgres -d flowers -c '\d prices'"
im 'bash cleanup.sh --yes'
hoc
