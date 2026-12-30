#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c92a)$(docker volume ls -q --filter name=dkp-c92a)$(docker network ls -q --filter name=dkp-c92a)" ]; then
  echo "Đã có thứ mang tên dkp-c92a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c92a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Tệp Compose ghi giá trị không có dấu nháy / A compose file with values that have no quotes
cat > compose.yaml <<'YAML'
name: dkp-c92a

services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c92a]
    command: ["sleep", "1d"]
    environment:
      APP_VERSION: 1.10
      UPLOAD_MASK: 0027
      PORT: 3000

networks:
  default:
    labels: [dkp.lab=c92a]
YAML
docker compose up -d
