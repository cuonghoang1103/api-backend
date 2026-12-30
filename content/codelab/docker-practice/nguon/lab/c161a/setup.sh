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
if [ -n "$(docker ps -aq --filter name=dkp-c161a)$(docker network ls -q --filter name=dkp-c161a)$(docker volume ls -q --filter name=dkp-c161a)$(docker images -q --filter 'reference=dkp-c161a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c161a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c161a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dự án chép từ máy Mac: node_modules đã cài sẵn, cho macOS / A project from a Mac: node_modules is already there, for macOS
mkdir -p api/node_modules/engine api/.git
echo darwin > api/node_modules/engine/built-for
echo 'packed history' > api/.git/pack
echo 'DB_PASSWORD=demo-only' > api/.env
echo 'DB_PASSWORD=' > api/.env.example
cat > api/install.sh <<'TXT'
#!/bin/sh
# Thay cho npm install: gói có rồi thì thôi / Stands in for npm install: what is already there is left alone
if [ -d node_modules/engine ]; then echo 'up to date'; exit 0; fi
mkdir -p node_modules/engine
uname -s | tr A-Z a-z > node_modules/engine/built-for
echo 'added 1 package'
TXT
cat > api/index.js <<'TXT'
const built = require('fs').readFileSync('node_modules/engine/built-for', 'utf8').trim()
if (built !== process.platform) { console.log('engine was built for ' + built + ', this is ' + process.platform); process.exit(1) }
console.log('engine loaded on ' + process.platform)
TXT
cat > api/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN sh install.sh
CMD ["node", "index.js"]
DOCKER
