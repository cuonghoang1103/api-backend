#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c55a)$(docker images -q --filter 'reference=dkp-c55a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c55a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c55a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục tag của lần trước được đổi tên, không bị xoá / An older tag folder is renamed, not deleted
[ ! -e tag ] || mv tag "tag-cu-$(date +%H%M%S)"
# 2. Dockerfile dựng được nhưng có mấy chỗ đáng ngờ / It builds, but the checker has remarks
mkdir -p tag
echo "price tag" > tag/card.txt
cat > tag/Dockerfile <<'DOCKER'
FROM alpine:3.20 as base
ENV SIZE small
COPY $FILE /card/
CMD cat /card/card.txt
DOCKER
