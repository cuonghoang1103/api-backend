#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c93a)$(docker volume ls -q --filter name=dkp-c93a)$(docker network ls -q --filter name=dkp-c93a)" ]; then
  echo "Đã có thứ mang tên dkp-c93a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c93a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. db cần 3 giây mới nghe cổng 5432, api thì gọi đúng một lần
#    db needs 3 seconds before it listens on 5432, the api tries only once
cat > compose.yaml <<'YAML'
name: dkp-c93a

services:
  db:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "sleep 3; exec nc -lk -p 5432 -e echo welcome"]
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "nc -w 2 db 5432 2>/dev/null || { echo db refused; exit 1; }; exec sleep 1d"]
    depends_on:
      - db

networks:
  default:
    labels: [dkp.lab=c93a]
YAML
docker compose up -d
