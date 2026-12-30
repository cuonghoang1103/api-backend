#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c112b)$(docker network ls -q --filter name=dkp-c112b)" ]; then
  echo "Đã có thứ mang tên dkp-c112b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c112b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ tính mã kiểm tra, chưa có hạn mức nào. Đừng bật trước khi đặt trần
#    The checksum service has no limits yet. Do not start it before you set them
cat > compose.yaml <<'YAML'
name: dkp-c112b

services:
  calc:
    image: alpine:3.20
    labels: [dkp.lab=c112b]
    command: ["sh", "-c", "while :; do :; done"]

networks:
  default:
    labels: [dkp.lab=c112b]
YAML
echo "compose.yaml is ready"
