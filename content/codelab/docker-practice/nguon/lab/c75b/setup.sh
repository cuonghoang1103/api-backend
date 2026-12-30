#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c75b)" ]; then echo "Tên dkp-c75b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c75b)" ]; then echo "Tên dkp-c75b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c75b)" ]; then echo "Tên dkp-c75b đã có người dùng / Name in use"; exit 1; fi

docker volume create --label dkp.lab=c75b dkp-c75b-old

docker run --label dkp.lab=c75b --name dkp-c75b-seed --rm -v dkp-c75b-old:/d -v "$PWD:/out" alpine:3.20 sh -c 'echo red >/d/a; echo blue >/d/b; tar -C /d -czf /out/stock.tgz .'
