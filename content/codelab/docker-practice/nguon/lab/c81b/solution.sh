#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker network create --internal --label dkp.lab=c81b dkp-c81b-room
docker run --label dkp.lab=c81b --name dkp-c81b-one -d --network dkp-c81b-room alpine:3.20 sleep 1d
docker run --label dkp.lab=c81b --name dkp-c81b-two -d --network dkp-c81b-room alpine:3.20 sleep 1d
docker exec dkp-c81b-one ip route
docker exec dkp-c81b-one getent hosts dkp-c81b-two
