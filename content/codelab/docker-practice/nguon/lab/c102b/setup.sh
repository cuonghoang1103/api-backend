#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=redis:8-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c102b)$(docker volume ls -q --filter name=dkp-c102b)$(docker network ls -q --filter name=dkp-c102b)" ]; then
  echo "Đã có thứ mang tên dkp-c102b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c102b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hàng đợi in: có trần dữ liệu, nhưng khi đầy thì xoá bớt phiếu, và chưa ghi nhật ký
#    A print queue: the data has a limit, but tickets are dropped when it is full, and there is no log yet
cat > compose.yaml <<'YAML'
name: dkp-c102b

services:
  queue:
    image: redis:8-alpine
    labels: [dkp.lab=c102b]
    command: redis-server --maxmemory 32mb --maxmemory-policy allkeys-lru
    mem_limit: 128m
    volumes: ["data:/data"]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -q PONG"]
      interval: 1s
      retries: 20

volumes:
  data:
    labels: [dkp.lab=c102b]

networks:
  default:
    labels: [dkp.lab=c102b]
YAML
docker compose up -d --wait
