#!/usr/bin/env bash
set -eu
docker port dkp-c82a-web
docker rm -f dkp-c82a-web
docker run -d --name dkp-c82a-web --label dkp.lab=c82a -p 127.0.0.1:28211:80 nginx:1.27-alpine
docker port dkp-c82a-web
sleep 1
curl -s http://127.0.0.1:28211 | grep title
