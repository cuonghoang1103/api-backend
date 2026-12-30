#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c57a)$(docker images -q --filter 'reference=dkp-c57a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c57a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c57a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục store của lần trước được đổi tên, không bị xoá / An older store folder is renamed, not deleted
[ ! -e store ] || mv store "store-cu-$(date +%H%M%S)"
# 2. Mô tả hay đổi lại được chép trước bước nặng / The text that changes most is copied first
mkdir -p store
printf 'lamp 300\nchair 150\ndesk 900\n' > store/prices.txt
echo "autumn" > store/description.txt
cat > store/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY . /shop
RUN sleep 3 && sort -k2 -n /shop/prices.txt > /shop/sorted.txt
CMD ["cat", "/shop/sorted.txt", "/shop/description.txt"]
DOCKER
