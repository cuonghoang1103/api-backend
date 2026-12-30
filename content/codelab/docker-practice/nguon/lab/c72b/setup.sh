#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c72b)" ]; then echo "Tên dkp-c72b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c72b)" ]; then echo "Tên dkp-c72b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c72b)" ]; then echo "Tên dkp-c72b đã có người dùng / Name in use"; exit 1; fi

docker volume create --label dkp.lab=c72b dkp-c72b-load

docker run --label dkp.lab=c72b --name dkp-c72b-writer -d -v dkp-c72b-load:/out alpine:3.20 sleep 1d
docker exec dkp-c72b-writer sh -c 'echo box1 > /out/list'
