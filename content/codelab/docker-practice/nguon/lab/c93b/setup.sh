#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c93b)$(docker volume ls -q --filter name=dkp-c93b)$(docker network ls -q --filter name=dkp-c93b)" ]; then
  echo "Đã có thứ mang tên dkp-c93b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c93b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. migrate tạo bảng trong volume, api cần bảng đó / migrate makes the table, the api needs it
cat > compose.yaml <<'YAML'
name: dkp-c93b

services:
  migrate:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sh", "-c", "sleep 2; mkdir /data/orders && echo created"]
    volumes:
      - data:/data
    restart: "no"
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sh", "-c", "ls -d /data/orders && exec sleep 1d"]
    volumes:
      - data:/data
    depends_on:
      - migrate

volumes:
  data:
    labels: [dkp.lab=c93b]

networks:
  default:
    labels: [dkp.lab=c93b]
YAML
docker compose up -d
