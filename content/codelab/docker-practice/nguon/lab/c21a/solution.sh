#!/usr/bin/env bash
set -eu
docker port dkp-c21a-shop
docker rm -f dkp-c21a-shop
docker run -d --name dkp-c21a-shop -p 127.0.0.1:28211:80 --label dkp.lab=c21a nginx:1.27-alpine
sleep 2
curl -s http://127.0.0.1:28211/ | grep title
