#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c101b)$(docker network ls -q --filter name=dkp-c101b)" ]; then
  echo "Đã có thứ mang tên dkp-c101b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c101b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Ba dịch vụ của nhóm kho đang chung một mạng / Three services of the stock team share one network
cat > compose.yaml <<'YAML'
name: dkp-c101b

services:
  web:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [front]
  api:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [front]
  store:
    image: alpine:3.20
    labels: [dkp.lab=c101b]
    command: sleep 1d
    networks: [front]

networks:
  front:
    labels: [dkp.lab=c101b]
  back:
    internal: true
    labels: [dkp.lab=c101b]
YAML
docker compose up -d
