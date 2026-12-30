#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c75a)" ]; then echo "Tên dkp-c75a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c75a)" ]; then echo "Tên dkp-c75a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c75a)" ]; then echo "Tên dkp-c75a đã có người dùng / Name in use"; exit 1; fi

docker volume create --label dkp.lab=c75a dkp-c75a-orders

docker run --label dkp.lab=c75a --name dkp-c75a-data --rm -v dkp-c75a-orders:/d alpine:3.20 sh -c 'echo 20 > /d/list; echo 1 > /d/.index'
mkdir out
