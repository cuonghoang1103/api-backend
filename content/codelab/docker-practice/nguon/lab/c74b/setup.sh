#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c74b)" ]; then echo "Tên dkp-c74b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c74b)" ]; then echo "Tên dkp-c74b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c74b)" ]; then echo "Tên dkp-c74b đã có người dùng / Name in use"; exit 1; fi



docker run --label dkp.lab=c74b --name dkp-c74b-test -d --tmpfs /keys:size=1m,mode=0700 alpine:3.20 sleep 1d
