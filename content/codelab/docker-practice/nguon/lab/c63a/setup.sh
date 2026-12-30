#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c63a)$(docker images -q --filter 'reference=dkp-c63a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c63a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c63a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục cards của lần trước được đổi tên, không bị xoá / An older cards folder is renamed, not deleted
[ ! -e cards ] || mv cards "cards-cu-$(date +%H%M%S)"
# 2. Gói nén to, chỉ cần một tấm thiệp / A big archive, one card is enough
mkdir -p cards/t
echo "Happy New Year" > cards/t/card.txt
head -c 4000000 /dev/urandom > cards/t/photos.bin
tar -C cards/t -cf cards/archive.tar card.txt photos.bin
rm -r cards/t
cat > cards/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY archive.tar /tmp/archive.tar
RUN mkdir /app && tar -xf /tmp/archive.tar -C /app card.txt
RUN rm /tmp/archive.tar
CMD ["cat", "/app/card.txt"]
DOCKER
docker build --label dkp.lab=c63a -q -t dkp-c63a:old cards
