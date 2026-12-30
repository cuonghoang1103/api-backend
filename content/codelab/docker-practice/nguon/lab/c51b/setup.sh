#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c51b)$(docker images -q --filter 'reference=dkp-c51b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c51b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c51b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục catalog của lần trước được đổi tên, không bị xoá / An older catalog folder is renamed, not deleted
[ ! -e catalog ] || mv catalog "catalog-cu-$(date +%H%M%S)"
# 2. Mã phát hành khai quá sớm / The release number is declared too early
mkdir -p catalog
printf 'table\nchair\nlamp\n' > catalog/items.txt
cat > catalog/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG REV
COPY items.txt /items.txt
RUN sleep 2 && sort /items.txt > /catalog.txt
LABEL rev=$REV
CMD ["cat", "/catalog.txt"]
DOCKER
