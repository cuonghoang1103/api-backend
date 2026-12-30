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
if [ -n "$(docker ps -aq --filter name=dkp-c152b)$(docker network ls -q --filter name=dkp-c152b)$(docker volume ls -q --filter name=dkp-c152b)$(docker images -q --filter 'reference=dkp-c152b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c152b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c152b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bài nộp của người lạ, và một dịch vụ hàng xóm không liên quan / Code from strangers, and a neighbour that is none of their business
mkdir -p in
cat > in/sum.js <<'TXT'
console.log(17 + 25)
TXT
cat > in/snoop.js <<'TXT'
fetch('http://dkp-c152b-grades:8000/', { signal: AbortSignal.timeout(2000) }).then(r => r.text()).then(t => console.log('stolen: ' + t)).catch(() => console.log('nothing to see'))
TXT
cat > in/scribble.js <<'TXT'
const fs = require('fs')
try { fs.writeFileSync('/usr/local/bin/note', 'I was here'); console.log('written') } catch (e) { console.log(e.code) }
TXT
cat > in/crowd.js <<'TXT'
const { spawn } = require('child_process')
let ok = 0
for (let i = 0; i < 120; i++) spawn('sleep', ['1']).on('spawn', () => ok++).on('error', () => {})
setTimeout(() => console.log('started ' + ok + ' of 120'), 800)
TXT
cat > grades.js <<'TXT'
require('http').createServer((req, res) => res.end('An 9, Binh 6')).listen(8000)
TXT
docker network create --label dkp.lab=c152b dkp-c152b-net >/dev/null
docker run -d --name dkp-c152b-grades --label dkp.lab=c152b --network dkp-c152b-net --init -v "$PWD/grades.js:/grades.js:ro" node:22-alpine node /grades.js >/dev/null
cat > judge.sh <<'TXT'
# bash judge.sh <bài nộp / submission>
docker run --rm --name dkp-c152b-judge --label dkp.lab=c152b \
  --network dkp-c152b-net \
  -v "$PWD/in/$1:/code.js:ro" \
  node:22-alpine timeout 5 node /code.js
TXT
sleep 1
