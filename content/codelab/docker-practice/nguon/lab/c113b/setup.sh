#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c113b)$(docker network ls -q --filter name=dkp-c113b)" ]; then
  echo "Đã có thứ mang tên dkp-c113b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c113b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ đồng bộ đang chạy với log mặc định / The sync service runs with the default log settings
cat > compose.yaml <<'YAML'
name: dkp-c113b

services:
  sync:
    image: alpine:3.20
    labels: [dkp.lab=c113b]
    command: ["sh", "-c", "while true; do date '+%T synced'; sleep 1; done"]

networks:
  default:
    labels: [dkp.lab=c113b]
YAML
docker compose up -d
docker inspect dkp-c113b-sync-1 -f '{{json .HostConfig.LogConfig}}'
