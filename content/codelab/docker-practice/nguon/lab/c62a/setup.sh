#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c62a)$(docker images -q --filter 'reference=dkp-c62a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c62a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c62a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục mini của lần trước được đổi tên, không bị xoá / An older mini folder is renamed, not deleted
[ ! -e mini ] || mv mini "mini-cu-$(date +%H%M%S)"
# 2. Ảnh trống, chỉ có một chương trình của Alpine / An empty image with one program from Alpine
mkdir -p mini
cat > mini/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS tools

FROM scratch
COPY --from=tools /bin/busybox /busybox
CMD ["/busybox", "echo", "hello from an empty image"]
DOCKER
docker build --label dkp.lab=c62a -q -t dkp-c62a:old mini
docker run --rm dkp-c62a:old || true
