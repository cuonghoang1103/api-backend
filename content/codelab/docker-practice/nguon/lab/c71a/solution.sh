#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker inspect dkp-c71a-seal -f '{{range .Mounts}}{{.Name}}{{end}}'
docker exec dkp-c71a-seal cat /box/stamp /note
docker rm -f dkp-c71a-seal
docker run --label dkp.lab=c71a --name dkp-c71a-next -d -v dkp-c71a-box:/desk alpine:3.20 sleep 1d
docker exec dkp-c71a-next cat /desk/stamp
