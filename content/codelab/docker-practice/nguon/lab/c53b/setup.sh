#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c53b)$(docker images -q --filter 'reference=dkp-c53b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c53b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c53b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục visit của lần trước được đổi tên, không bị xoá / An older visit folder is renamed, not deleted
[ ! -e visit ] || mv visit "visit-cu-$(date +%H%M%S)"
# 2. Lượt dựng chạy bằng người dùng 1001 / The build runs as user 1001
mkdir -p visit
cat > visit/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /work
RUN chown 1001:1001 /work
USER 1001:1001
RUN --mount=type=cache,id=dkp-c53b,target=/cache \
    echo "built by user $(id -u)" > /cache/log && cp /cache/log /work/log
CMD ["cat", "/work/log"]
DOCKER
