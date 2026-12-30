#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c124a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c124a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c124a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine AS src
WORKDIR /app
COPY *.js ./
FROM src AS build
docker run --label dkp.lab=c124a --pull=never --memory 128m --cpus 0.5 --name dkp-c124a- node index.js
CMD ["node","index.js"]
END_FILE
cat > index.js <<'END_FILE'
require('./Totals.js')
END_FILE
cat > totals.js <<'END_FILE'
console.log('sum 42')
END_FILE
cat > build.sh <<'END_FILE'
set -eu
docker build --network=none --pull=false --label dkp.lab=c124a -t dkp-c124a:final --progress plain .
docker run --label dkp.lab=c124a --pull=never --memory 128m --cpus 0.5 --name dkp-c124a-test --rm dkp-c124a:final
END_FILE
cat > inspect.sh <<'END_FILE'
set -eu
docker build --network=none --pull=false --label dkp.lab=c124a -t dkp-c124a:src --target src .
docker run --label dkp.lab=c124a --pull=never --memory 128m --cpus 0.5 --name dkp-c124a-inspect --rm dkp-c124a:src ls /app
END_FILE
if bash build.sh > failed.txt 2>&1; then exit 1; fi
