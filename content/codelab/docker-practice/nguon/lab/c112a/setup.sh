#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c112a)" ]; then
  echo "Đã có thứ mang tên dkp-c112a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c112a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Báo cáo cuối tháng, giữ dữ liệu trong RAM rồi mới in / The monthly report keeps its data in memory, then prints
cat > report.js <<'TXT'
const parts = []
for (let i = 1; i <= 12; i++) {
  parts.push(Buffer.alloc(12 * 1024 * 1024, i))   // mỗi phần 12 MiB / 12 MiB each
  console.log('part ' + i)
}
console.log('report done')
TXT
echo "report.js is ready"
