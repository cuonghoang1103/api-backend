#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c141a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -d "daily notes" ] || mkdir "daily notes"
printf 'pear\napple\npear\n' > "daily notes/list.txt"
