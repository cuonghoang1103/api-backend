#!/usr/bin/env bash
set -eu
docker exec dkp-c83a-app nc -w 2 api 4000
docker run -d --name dkp-c83a-v2 --label dkp.lab=c83a --network dkp-c83a-net --network-alias api alpine:3.20 nc -lk -p 4000 -e echo version 2
docker exec dkp-c83a-app nc -w 2 dkp-c83a-v2 4000
docker rm -f dkp-c83a-v1
docker exec dkp-c83a-app nc -w 2 api 4000
