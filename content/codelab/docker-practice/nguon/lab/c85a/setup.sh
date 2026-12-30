#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c85a)" ]; then echo "Tên dkp-c85a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c85a)" ]; then echo "Tên dkp-c85a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c85a)" ]; then echo "Tên dkp-c85a đã có người dùng / Name in use"; exit 1; fi


docker network create --label dkp.lab=c85a dkp-c85a-net
docker run --label dkp.lab=c85a --name dkp-c85a-svc -d --network dkp-c85a-net alpine:3.20 httpd -f -p 0.0.0.0:8123
