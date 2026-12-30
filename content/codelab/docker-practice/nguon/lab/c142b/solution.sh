#!/usr/bin/env bash
set -eu
docker exec -i dkp-c142b-db pg_restore --list < night.dump | grep prices > only.txt
cat only.txt
docker cp only.txt dkp-c142b-db:/tmp/only.txt
docker exec -i dkp-c142b-db pg_restore -U postgres -d flowers -L /tmp/only.txt < night.dump
