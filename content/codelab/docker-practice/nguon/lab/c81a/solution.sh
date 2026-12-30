#!/usr/bin/env bash
set -eu
docker exec dkp-c81a-app nc -w 2 dkp-c81a-db 5432 || true
docker network connect dkp-c81a-back dkp-c81a-app
docker exec dkp-c81a-app nc -w 2 dkp-c81a-db 5432
docker network disconnect dkp-c81a-front dkp-c81a-app
docker inspect dkp-c81a-app -f '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}'
