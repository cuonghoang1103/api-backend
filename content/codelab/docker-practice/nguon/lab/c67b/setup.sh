#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c67b)$(docker images -q --filter 'reference=dkp-c67b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c67b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c67b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục checker của lần trước được đổi tên, không bị xoá / An older checker folder is renamed, not deleted
[ ! -e checker ] || mv checker "checker-cu-$(date +%H%M%S)"
# 2. Công cụ kiểm tra gửi cho nơi không có mạng / A small checker for a place without a network
mkdir -p checker
cat > checker/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS tools

FROM scratch
COPY --from=tools /bin/busybox /busybox
CMD ["/busybox", "id", "-u"]
DOCKER
