#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c81a)" ]; then echo "Tên dkp-c81a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c81a)" ]; then echo "Tên dkp-c81a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c81a)" ]; then echo "Tên dkp-c81a đã có người dùng / Name in use"; exit 1; fi


docker network create --label dkp.lab=c81a dkp-c81a-net
docker network create --label dkp.lab=c81a dkp-c81a-side
docker run --label dkp.lab=c81a --name dkp-c81a-book -d --network dkp-c81a-net alpine:3.20 sleep 1d
docker run --label dkp.lab=c81a --name dkp-c81a-reader -d --network dkp-c81a-side alpine:3.20 sleep 1d
