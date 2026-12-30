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
if [ -n "$(docker ps -aq --filter name=dkp-c134a)$(docker network ls -q --filter name=dkp-c134a)$(docker volume ls -q --filter name=dkp-c134a)$(docker images -q --filter 'reference=dkp-c134a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c134a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c134a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bước dựng ghi hai nghìn tệp nhỏ vào cache / A build step that writes two thousand small files into its cache
mkdir -p src
echo 'Winter coats, 30 percent off' > src/title.txt
cat > src/build.js <<'TXT'
const fs = require('fs')
fs.mkdirSync('/app/cache', { recursive: true })
const t = Date.now()
for (let i = 0; i < 2000; i++) fs.writeFileSync('/app/cache/part' + i + '.js', 'x'.repeat(200))
console.log(fs.readFileSync('/app/title.txt', 'utf8').trim() + ' · 2000 files in ' + (Date.now() - t) + ' ms')
TXT
cat > compose.yaml <<'YAML'
name: dkp-c134a

services:
  build:
    image: node:22-alpine
    labels: [dkp.lab=c134a]
    command: ["node", "/app/build.js"]
    volumes:
      - ./src:/app

networks:
  default:
    labels: [dkp.lab=c134a]
YAML
docker compose run --rm -T build
