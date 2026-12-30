#!/usr/bin/env bash
set -eu
for anh in nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c115b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c115b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c115b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
docker run --label dkp.lab=c115b --pull=never --memory 128m --cpus 0.5 --name dkp-c115b-web -d -p 127.0.0.1:28115:80 nginx:1.27-alpine
echo sample > backup.dump
: > empty.dump
cat > monitor.sh <<'END_FILE'
set -eu
echo ok > pulse.txt
END_FILE
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28115/ >/dev/null 2>&1; then break; fi
  sleep 1
done
