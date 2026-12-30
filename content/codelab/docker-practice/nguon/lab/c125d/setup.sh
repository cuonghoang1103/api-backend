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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c125d)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c125d)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c125d:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > export.js <<'END_FILE'
const buffers=[]
for(let i=1;i<=10;i++){
  const data=Buffer.alloc(12*1024*1024,i)
  buffers.push(data)
  console.log('done '+data[0])
}
console.log('complete')
END_FILE
cat > retry.sh <<'END_FILE'
set -eu
docker create --name dkp-c125d-new --label dkp.lab=c125d --pull=never --memory 64m --memory-swap 64m --cpus 0.5 node:22-alpine node -e "$(cat export.js)"
[ "$(docker inspect dkp-c125d-new -f '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ]
docker start dkp-c125d-new
docker wait dkp-c125d-new
END_FILE
set -eu
docker create --name dkp-c125d-old --label dkp.lab=c125d --pull=never --memory 64m --memory-swap 64m --cpus 0.5 node:22-alpine node -e "$(cat export.js)"
[ "$(docker inspect dkp-c125d-old -f '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ]
docker start dkp-c125d-old
docker wait dkp-c125d-old
