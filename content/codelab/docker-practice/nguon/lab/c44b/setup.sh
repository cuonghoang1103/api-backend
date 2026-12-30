#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c44b)$(docker images -q --filter 'reference=dkp-c44b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c44b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c44b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục gate của lần trước được đổi tên, không bị xoá / An older gate folder is renamed, not deleted
[ ! -e gate ] || mv gate "gate-cu-$(date +%H%M%S)"
# 2. Mã duyệt giả đi vào qua ARG / A made-up permit goes in through ARG
mkdir -p gate
echo "demo-permit-2718" > permit.txt
cat > gate/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG PERMIT
RUN test -n "$PERMIT" && echo "approved" > /status.txt
CMD ["cat", "/status.txt"]
DOCKER
docker build --label dkp.lab=c44b -q --build-arg PERMIT=demo-permit-2718 -t dkp-c44b:old gate
