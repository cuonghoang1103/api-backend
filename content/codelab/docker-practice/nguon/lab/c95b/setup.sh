#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c95b)$(docker volume ls -q --filter name=dkp-c95b)$(docker network ls -q --filter name=dkp-c95b)" ]; then
  echo "Đã có thứ mang tên dkp-c95b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c95b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Tệp nền dùng chung, còn vài thứ của lúc phát triển / The shared base file with leftovers of development
cat > compose.yaml <<'YAML'
name: dkp-c95b

services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c95b]
    command: ["sleep", "1d"]
    environment:
      LOG_LEVEL: info
      DEBUG_TOKEN: open-sesame
    volumes:
      - scratch:/scratch

volumes:
  scratch:
    labels: [dkp.lab=c95b]

networks:
  default:
    labels: [dkp.lab=c95b]
YAML
