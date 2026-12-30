#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c83b --name dkp-c83b-gate -d --network dkp-c83b-front alpine:3.20 sleep 1d
docker run --label dkp.lab=c83b --name dkp-c83b-store -d --network dkp-c83b-back alpine:3.20 sleep 1d
docker run --label dkp.lab=c83b --name dkp-c83b-job -d --network dkp-c83b-front alpine:3.20 sleep 1d
docker network connect dkp-c83b-back dkp-c83b-job
docker exec dkp-c83b-gate getent hosts dkp-c83b-job
docker exec dkp-c83b-job getent hosts dkp-c83b-store
docker exec dkp-c83b-gate getent hosts dkp-c83b-store || true
