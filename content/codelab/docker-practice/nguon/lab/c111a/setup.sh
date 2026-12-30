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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c111a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c111a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c111a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
docker run --label dkp.lab=c111a --pull=never --memory 128m --cpus 0.5 --name dkp-c111a-first alpine:3.20 sh -c 'echo convert; exit 7' || [ "$?" = 7 ]
