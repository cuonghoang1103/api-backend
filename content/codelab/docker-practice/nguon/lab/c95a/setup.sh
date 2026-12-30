#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c95a)$(docker volume ls -q --filter name=dkp-c95a)$(docker network ls -q --filter name=dkp-c95a)" ]; then
  echo "Đã có thứ mang tên dkp-c95a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c95a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Tệp nền, và tệp ghi đè cho máy lập trình viên / The base file and the override for developers
cat > compose.yaml <<'YAML'
name: dkp-c95a

services:
  web:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c95a]
    ports:
      - "127.0.0.1:28351:80"
    environment:
      MODE: production
      LOG_LEVEL: info

networks:
  default:
    labels: [dkp.lab=c95a]
YAML
cat > compose.override.yaml <<'YAML'
services:
  web:
    environment:
      MODE: development
YAML
