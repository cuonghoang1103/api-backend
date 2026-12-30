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
if [ -n "$(docker ps -aq --filter name=dkp-c164b)$(docker network ls -q --filter name=dkp-c164b)$(docker volume ls -q --filter name=dkp-c164b)$(docker images -q --filter 'reference=dkp-c164b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c164b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c164b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ cần SEAT_KEY để ký vé, .env trên máy chủ đã có nó / A service that signs tickets with SEAT_KEY, and .env on the server has it
echo 'SEAT_KEY=demo-only' > .env
cat > app.js <<'TXT'
if (!process.env.SEAT_KEY) { console.log('SEAT_KEY is missing, stopping'); process.exit(1) }
console.log('signing tickets with a key of ' + process.env.SEAT_KEY.length + ' characters')
setInterval(() => {}, 1000)
TXT
cat > compose.yaml <<'YAML'
name: dkp-c164b

services:
  tickets:
    image: node:22-alpine
    labels: [dkp.lab=c164b]
    init: true
    restart: unless-stopped
    command: ["node", "/app.js"]
    environment:
      TZ: Asia/Ho_Chi_Minh
    volumes: ["./app.js:/app.js:ro"]

networks:
  default:
    labels: [dkp.lab=c164b]
YAML
docker compose up -d
sleep 6
