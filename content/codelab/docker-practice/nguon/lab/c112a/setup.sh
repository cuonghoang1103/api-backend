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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c112a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c112a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c112a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > leak.js <<'END_FILE'
const keep=[]
for(let i=0;i<24;i++) keep.push(Buffer.alloc(8*1024*1024,1))
END_FILE
cat > run.sh <<'END_FILE'
set -eu
docker create --name dkp-c112a-leak --label dkp.lab=c112a --pull=never --memory 64m --memory-swap 64m --cpus 0.5 node:22-alpine node -e "$(cat leak.js)"
[ "$(docker inspect dkp-c112a-leak -f '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ]
docker start dkp-c112a-leak
docker wait dkp-c112a-leak
END_FILE
