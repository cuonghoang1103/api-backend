#!/usr/bin/env bash
set -eu
docker port dkp-c21-site
docker run -d --name dkp-c21-site2 -p 127.0.0.1:28122:80 --label dkp.lab=c21 nginx:1.27-alpine
docker port dkp-c21-site2
sleep 2
curl -s http://127.0.0.1:28122/ | grep title
