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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c113a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c113a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c113a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > write.sh <<'END_FILE'
set -eu
docker run --label dkp.lab=c113a --pull=never --memory 128m --cpus 0.5 --name dkp-c113a-writer --log-driver json-file alpine:3.20 sh -c 'i=0; while [ "$i" -lt 30000 ]; do i=$((i+1)); printf "%05d %0128d\n" "$i" 0; done' > /dev/null
END_FILE
