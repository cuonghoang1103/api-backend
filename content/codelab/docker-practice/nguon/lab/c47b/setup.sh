#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c47b)$(docker images -q --filter 'reference=dkp-c47b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c47b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c47b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục counter của lần trước được đổi tên, không bị xoá / An older counter folder is renamed, not deleted
[ ! -e counter ] || mv counter "counter-cu-$(date +%H%M%S)"
# 2. Phiếu bàn giao ca, còn thiếu gần hết / The handover slip, most of it is still missing
mkdir -p counter
cat > counter/start.sh <<'TXT'
#!/bin/sh
echo "ready"
TXT
cat > counter/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY start.sh /
CMD ["sh", "/start.sh"]
DOCKER
