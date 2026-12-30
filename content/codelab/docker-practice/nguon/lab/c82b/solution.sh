#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c82b --format '{{.Names}} {{.Status}} {{.Ports}}'
docker rm -f dkp-c82b-trial dkp-c82b-shop
docker run -d --name dkp-c82b-shop --label dkp.lab=c82b -p 127.0.0.1:28221:80 nginx:1.27-alpine
sleep 1
curl -s http://127.0.0.1:28221 | grep title
