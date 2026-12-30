#!/usr/bin/env bash
set -eu
for anh in redis:8-alpine node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c142a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
docker run --pull=never --label dkp.lab=c142a --name dkp-c142a-cache --network=none --tmpfs /data:size=16m -d redis:8-alpine
for i in {1..10}; do
  if docker exec dkp-c142a-cache redis-cli ping | grep -qx PONG; then break; fi
  sleep 1
done
docker exec dkp-c142a-cache redis-cli ping | grep -qx PONG
docker exec dkp-c142a-cache redis-cli set plan morning
