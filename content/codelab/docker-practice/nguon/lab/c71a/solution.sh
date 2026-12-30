#!/usr/bin/env bash
set -eu
docker inspect dkp-c71a-old -f '{{range .Mounts}}{{.Type}} {{.Name}} {{.Destination}}{{end}}'
docker exec dkp-c71a-old cat /box/last-invoice /note
docker rm -f dkp-c71a-old
docker run -d --name dkp-c71a-new --label dkp.lab=c71a -v dkp-c71a-box:/data alpine:3.20 sleep 1d
docker exec dkp-c71a-new cat /data/last-invoice
