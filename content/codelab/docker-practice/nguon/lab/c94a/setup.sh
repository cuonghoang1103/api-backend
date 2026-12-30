#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c94a)$(docker volume ls -q --filter name=dkp-c94a)$(docker network ls -q --filter name=dkp-c94a)" ]; then
  echo "Đã có thứ mang tên dkp-c94a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c94a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Mật khẩu giả nằm thẳng trong tệp Compose / A fake password sits in the compose file
cat > compose.yaml <<'YAML'
name: dkp-c94a

services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c94a]
    command: ["sh", "-c", "echo mode=$$MODE; exec sleep 1d"]
    environment:
      DB_PASS: practice-only
      MODE: dev

networks:
  default:
    labels: [dkp.lab=c94a]
YAML
docker compose up -d
