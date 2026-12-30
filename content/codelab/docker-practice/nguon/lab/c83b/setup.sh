#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c83b)" ]; then echo "Tên dkp-c83b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c83b)" ]; then echo "Tên dkp-c83b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c83b)" ]; then echo "Tên dkp-c83b đã có người dùng / Name in use"; exit 1; fi


docker network create --label dkp.lab=c83b dkp-c83b-front
docker network create --internal --label dkp.lab=c83b dkp-c83b-back
