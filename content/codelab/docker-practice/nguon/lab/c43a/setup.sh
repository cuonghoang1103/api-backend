#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c43a)$(docker images -q --filter 'reference=dkp-c43a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c43a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c43a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục desk của lần trước được đổi tên, không bị xoá / An older desk folder is renamed, not deleted
[ ! -e desk ] || mv desk "desk-cu-$(date +%H%M%S)"
# 2. Dockerfile còn hai dòng CMD sau khi ghép mã / A merge left two CMD lines behind
mkdir -p desk
cat > desk/Dockerfile <<'DOCKER'
FROM alpine:3.20
ENV SHIFT=day
CMD ["sh", "-c", "echo hello"]
CMD ["echo", "shift: $SHIFT"]
DOCKER
docker build --label dkp.lab=c43a -q -t dkp-c43a:old desk
docker run --rm dkp-c43a:old
