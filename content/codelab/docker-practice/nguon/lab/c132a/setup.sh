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
if [ -n "$(docker ps -aq --filter name=dkp-c132a)$(docker network ls -q --filter name=dkp-c132a)$(docker volume ls -q --filter name=dkp-c132a)$(docker images -q --filter 'reference=dkp-c132a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c132a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c132a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Ứng dụng dùng một thư viện nhỏ tên tidy, ảnh đã cài sẵn / The app uses a small library, tidy, installed in the image
mkdir -p pool/src pool/vendor/tidy
echo "module.exports = s => '** ' + s + ' **'" > pool/vendor/tidy/index.js
echo "module.exports = 'Swim ticket: 40'" > pool/src/price.js
cat > pool/src/server.js <<'TXT'
const tidy = require('tidy')
const price = require('./price')
require('http').createServer((req, res) => res.end(tidy(price) + '\n')).listen(3000, () => console.log('listening, ' + price))
TXT
printf 'node_modules\n' > pool/.dockerignore
cat > pool/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
# Thay cho npm ci, vì bài này không cần mạng / Stands in for npm ci, this lab needs no network
RUN mkdir node_modules
COPY vendor/ node_modules/
COPY . .
CMD ["node", "src/server.js"]
DOCKER
docker build -q --label dkp.lab=c132a -t dkp-c132a:dev pool
cat > compose.yaml <<'YAML'
name: dkp-c132a

services:
  api:
    image: dkp-c132a:dev
    labels: [dkp.lab=c132a]
    init: true
    command: ["node", "--watch", "src/server.js"]
    ports: ["127.0.0.1:28132:3000"]
    volumes:
      - ./pool:/app

networks:
  default:
    labels: [dkp.lab=c132a]
YAML
docker compose up -d
