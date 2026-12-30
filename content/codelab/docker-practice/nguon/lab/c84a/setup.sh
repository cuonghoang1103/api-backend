#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c84a)" ]; then echo "Tên dkp-c84a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c84a)" ]; then echo "Tên dkp-c84a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c84a)" ]; then echo "Tên dkp-c84a đã có người dùng / Name in use"; exit 1; fi


docker network create --label dkp.lab=c84a dkp-c84a-net
docker run --label dkp.lab=c84a --name dkp-c84a-agent -d --network dkp-c84a-net alpine:3.20 sh -c 'echo count=3 > index.html; httpd -f -p 127.0.0.1:9000'
