#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c71b)" ]; then echo "Tên dkp-c71b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c71b)" ]; then echo "Tên dkp-c71b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c71b)" ]; then echo "Tên dkp-c71b đã có người dùng / Name in use"; exit 1; fi

docker volume create --label dkp.lab=c71b dkp-c71b-site
