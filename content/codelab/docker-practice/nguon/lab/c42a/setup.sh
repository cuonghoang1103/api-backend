#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c42a)$(docker images -q --filter 'reference=dkp-c42a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c42a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c42a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục menu của lần trước được đổi tên, không bị xoá / An older menu folder is renamed, not deleted
[ ! -e menu ] || mv menu "menu-cu-$(date +%H%M%S)"
# 2. Ảnh cũ: chép xong mới đổi chủ tệp / The old image changes the owner after the copy
mkdir -p menu/data
head -c 3000000 /dev/urandom > menu/data/photos.bin
echo "pho 60000" > menu/data/menu.txt
cat > menu/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY data /data
RUN chown -R 1001:1001 /data
USER 1001
CMD ["ls", "-ln", "/data"]
DOCKER
docker build --label dkp.lab=c42a -q -t dkp-c42a:old menu
