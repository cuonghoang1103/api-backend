#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c143b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker volume ls -q --filter name=dkp-c143b)" ] || { echo "Volume đã có / Volume exists"; exit 1; }
docker volume create --label dkp.lab=c143b dkp-c143b-data
docker run --pull=never --label dkp.lab=c143b --name dkp-c143b-fill --network=none --rm -v dkp-c143b-data:/data alpine:3.20 sh -c 'echo note > /data/page; echo 42 > /data/index'
