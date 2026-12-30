#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c52a)$(docker images -q --filter 'reference=dkp-c52a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c52a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c52a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục price của lần trước được đổi tên, không bị xoá / An older price folder is renamed, not deleted
[ ! -e price ] || mv price "price-cu-$(date +%H%M%S)"
# 2. Chép cả thư mục rồi mới sắp giá / The whole folder is copied before the sort
mkdir -p price
printf 'tea 25000\nlatte 45000\nmilk 30000\n' > price/prices.txt
echo "open until 21:00" > price/notes.txt
cat > price/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY . /shop
RUN sleep 2 && sort /shop/prices.txt > /shop/sorted.txt
CMD ["cat", "/shop/sorted.txt", "/shop/notes.txt"]
DOCKER
