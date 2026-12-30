#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c85b)" ]; then echo "Tên dkp-c85b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c85b)" ]; then echo "Tên dkp-c85b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c85b)" ]; then echo "Tên dkp-c85b đã có người dùng / Name in use"; exit 1; fi


docker network create --label dkp.lab=c85b dkp-c85b-net
docker run --label dkp.lab=c85b --name dkp-c85b-call -d --network dkp-c85b-net alpine:3.20 sleep 1d
docker run --label dkp.lab=c85b --name dkp-c85b-web -d --network dkp-c85b-net alpine:3.20 httpd -f -p 127.0.0.1:8080
