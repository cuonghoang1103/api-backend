#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c143b)$(docker network ls -q --filter name=dkp-c143b)$(docker volume ls -q --filter name=dkp-c143b)$(docker images -q --filter 'reference=dkp-c143b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c143b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c143b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Sổ công thức nấu ăn trong một volume, và bản nén của nó / A recipe book in a volume, and its archive
cat > book.js <<'TXT'
const fs = require('fs')
let recipes
try { recipes = fs.readdirSync('/data/recipes') } catch { console.log('no recipes found in /data/recipes'); process.exit(1) }
fs.appendFileSync('/data/visits.log', 'opened\n')
console.log(recipes.length + ' recipes, opened ' + fs.readFileSync('/data/visits.log', 'utf8').split('\n').filter(Boolean).length + ' times')
TXT
docker volume create --label dkp.lab=c143b dkp-c143b-old >/dev/null
docker run --rm --name dkp-c143b-fill --label dkp.lab=c143b -v dkp-c143b-old:/data alpine:3.20 sh -c '
  mkdir /data/recipes; for x in pho banh-xeo che; do echo "how to cook $x" > /data/recipes/$x.txt; done
  echo opened > /data/visits.log; chown -R 1000:1000 /data; chmod 600 /data/visits.log'
docker run --rm --name dkp-c143b-pack --label dkp.lab=c143b -v dkp-c143b-old:/data:ro -v "$PWD:/backup" alpine:3.20 tar czf /backup/book.tgz /data
docker volume rm dkp-c143b-old >/dev/null
docker volume create --label dkp.lab=c143b dkp-c143b-new >/dev/null
cat > open.sh <<'TXT'
# Sổ chạy bằng user 1000 trên volume mới / The book runs as user 1000 on the new volume
docker run --rm --name dkp-c143b-book --label dkp.lab=c143b -u 1000:1000 -v dkp-c143b-new:/data -v "$PWD/book.js:/book.js:ro" node:22-alpine node /book.js
TXT
bash open.sh || true
