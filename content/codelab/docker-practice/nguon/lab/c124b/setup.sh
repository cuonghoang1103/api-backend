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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c124b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c124b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c124b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM alpine:3.20
COPY rates.csv /rates.csv
COPY . /input/
CMD ["cat","/rates.csv"]
END_FILE
cat > rates.csv <<'END_FILE'
fee,8
END_FILE
cat > draft.csv <<'END_FILE'
fee,3
END_FILE
cat > .dockerignore <<'END_FILE'
*.csv
END_FILE
cat > build.sh <<'END_FILE'
set -eu
docker build --network=none --pull=false --label dkp.lab=c124b -t dkp-c124b:final --progress plain .
docker run --label dkp.lab=c124b --pull=never --memory 128m --cpus 0.5 --name dkp-c124b-test --rm dkp-c124b:final
END_FILE
if bash build.sh > failed.txt 2>&1; then exit 1; fi
