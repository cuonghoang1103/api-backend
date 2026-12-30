#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c125d)" ]; then
  echo "Đã có thứ mang tên dkp-c125d từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c125d is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bộ xuất dữ liệu chạy ban đêm với trần 64 MiB RAM / The nightly export runs under a limit of 64 MiB
cat > export.js <<'TXT'
const done = []
for (let i = 1; i <= 10; i++) {
  const batch = Buffer.alloc(8 * 1024 * 1024, i)   // đọc một lô 8 MiB / read one batch of 8 MiB
  done.push(batch)
  console.log('batch ' + batch[0] + ' written')
}
console.log('export complete')
TXT
cat > run.sh <<'TXT'
docker run --name "dkp-c125d-$1" --label dkp.lab=c125d --memory 64m --memory-swap 64m -v "$PWD/export.js:/export.js:ro" node:22-alpine node /export.js
TXT
bash run.sh old || true
