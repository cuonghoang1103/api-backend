#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c53a)$(docker images -q --filter 'reference=dkp-c53a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c53a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c53a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục packs của lần trước được đổi tên, không bị xoá / An older packs folder is renamed, not deleted
[ ! -e packs ] || mv packs "packs-cu-$(date +%H%M%S)"
# 2. Mỗi lần đổi danh sách là tải lại từ đầu / Every change of the list downloads everything again
mkdir -p packs
printf 'express\nzod\npg\n' > packs/list.txt
cat > packs/fetch.sh <<'TXT'
#!/bin/sh
# Trình cài gói thu nhỏ: có trong kho /cache thì lấy ra, chưa có thì "tải về" mất 1 giây
# A tiny package installer: it takes a package from /cache or "downloads" it in one second
set -eu
mkdir -p /cache /lib-app
for ten in $(cat /list.txt); do
  if [ -f "/cache/$ten" ]; then echo "from cache: $ten"
  else echo "downloaded: $ten"; sleep 1; echo "$ten" > "/cache/$ten"; fi
  cp "/cache/$ten" /lib-app/
done
TXT
cat > packs/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY fetch.sh list.txt /
RUN sh /fetch.sh
CMD ["ls", "/lib-app"]
DOCKER
