#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker network create --label dkp.lab=c85b dkp-c85b-lab
docker run -d --name dkp-c85b-db --network dkp-c85b-lab alpine:3.20 sh -c 'echo "no space left for data"; exit 1'
docker run -d --name dkp-c85b-till --network dkp-c85b-lab nginx:1.27-alpine sleep 1d
sleep 1
} >&2
khoi loi
chay 'docker exec dkp-c85b-till curl -sS http://dkp-c85b-db:5432'
chay "docker ps -a --filter name=dkp-c85b --format '{{.Names}} · {{.Networks}} · {{.Status}}'"
chay 'docker logs dkp-c85b-db'
im 'docker rm -f dkp-c85b-db dkp-c85b-till'
im 'docker network rm dkp-c85b-lab'
hoc
