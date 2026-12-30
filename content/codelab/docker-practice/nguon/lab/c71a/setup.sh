#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c71a)" ]; then echo "Tên dkp-c71a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c71a)" ]; then echo "Tên dkp-c71a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c71a)" ]; then echo "Tên dkp-c71a đã có người dùng / Name in use"; exit 1; fi

docker volume create --label dkp.lab=c71a dkp-c71a-box

docker run --label dkp.lab=c71a --name dkp-c71a-seal -d -v dkp-c71a-box:/box alpine:3.20 sleep 1d
docker exec dkp-c71a-seal sh -c 'echo blue > /box/stamp; echo draft > /note'
