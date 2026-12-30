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
if [ -n "$(docker ps -aq --filter name=dkp-c132b)$(docker network ls -q --filter name=dkp-c132b)$(docker volume ls -q --filter name=dkp-c132b)$(docker images -q --filter 'reference=dkp-c132b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c132b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c132b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ tính cước, bật sẵn cổng gỡ lỗi nhưng gắn vào không được / A fare service whose debugger cannot be reached
mkdir -p src
cat > src/fare.js <<'TXT'
const fare = km => (km <= 2 ? 12 : 12 + (km - 2) * 5)
require('http').createServer((req, res) => res.end('fare ' + fare(Number(req.url.slice(1))) + '\n')).listen(3000)
TXT
cat > compose.yaml <<'YAML'
name: dkp-c132b

services:
  fare:
    image: node:22-alpine
    labels: [dkp.lab=c132b]
    init: true
    command: ["node", "--inspect", "/app/fare.js"]
    volumes: ["./src:/app:ro"]
    ports:
      - "127.0.0.1:28133:9229"
      - "127.0.0.1:28134:3000"

networks:
  default:
    labels: [dkp.lab=c132b]
YAML
docker compose up -d
