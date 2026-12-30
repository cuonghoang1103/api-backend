#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c121a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c121a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c121a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
if docker run --label dkp.lab=c121a --pull=never --memory 128m --cpus 0.5 --name dkp-c121a-tally alpine:3.20 wcc -c /etc/hostname >launch.txt 2>&1; then exit 1; fi
