#!/usr/bin/env bash
set -eu
for anh in alpine:3.20 node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c132a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -d src ] || mkdir src
echo 10 > src/price.txt
cat > src/serve.sh <<'END_FILE'
cat /app/price.txt
exec sleep 1d
END_FILE
docker run --pull=never --label dkp.lab=c132a --name dkp-c132a-price --network=none -d -v "$PWD/src":/app:ro alpine:3.20 sh /app/serve.sh
