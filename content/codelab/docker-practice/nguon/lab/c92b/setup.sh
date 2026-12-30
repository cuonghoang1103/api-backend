#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c92b)$(docker volume ls -q --filter name=dkp-c92b)$(docker network ls -q --filter name=dkp-c92b)" ]; then
  echo "Đã có thứ mang tên dkp-c92b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c92b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ chưa có giới hạn nào / A service without any limit
cat > compose.yaml <<'YAML'
name: dkp-c92b

services:
  worker:
    image: alpine:3.20
    labels: [dkp.lab=c92b]
    command: ["sleep", "1d"]

networks:
  default:
    labels: [dkp.lab=c92b]
YAML
docker compose up -d
