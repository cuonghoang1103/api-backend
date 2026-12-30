#!/usr/bin/env bash
set -eu
docker network create --internal --label dkp.lab=c81b dkp-c81b-vault
docker run -d --name dkp-c81b-db --label dkp.lab=c81b --network dkp-c81b-vault alpine:3.20 nc -lk -p 5432 -e echo ready
docker network connect dkp-c81b-vault dkp-c81b-app
docker exec dkp-c81b-app nc -w 2 dkp-c81b-db 5432
docker exec dkp-c81b-db ip route | grep -c default || true
docker exec dkp-c81b-app ip route | grep -c default
