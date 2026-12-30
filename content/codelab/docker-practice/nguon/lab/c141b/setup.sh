#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c141b)$(docker network ls -q --filter name=dkp-c141b)$(docker volume ls -q --filter name=dkp-c141b)$(docker images -q --filter 'reference=dkp-c141b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c141b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c141b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai chương trình nhỏ và một hàm shell mượn Node / Two small programs and a shell function that borrows Node
cat > card.js <<'TXT'
const args = process.argv.slice(2)
console.log(args.length + ' cards')
for (const name of args) console.log('  Dear ' + name)
TXT
cat > sum.js <<'TXT'
const total = require('fs').readFileSync(0, 'utf8').split('\n').reduce((s, x) => s + Number(x), 0)
if (!total) { console.log('nothing to add up'); process.exit(3) }
console.log('total ' + total)
TXT
cat > tools.sh <<'TXT'
# source tools.sh, rồi gõ / then type: node22 card.js "An Nhien" "Bao Long"
node22() {
  docker run --rm --name dkp-c141b-node --label dkp.lab=c141b -v "$PWD:/w:ro" -w /w node:22-alpine node $*
  echo "(node22 finished)" >&2
}
TXT
