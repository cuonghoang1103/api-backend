#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c57b)$(docker images -q --filter 'reference=dkp-c57b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c57b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c57b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục team của lần trước được đổi tên, không bị xoá / An older team folder is renamed, not deleted
[ ! -e team ] || mv team "team-cu-$(date +%H%M%S)"
# 2. Ba chỗ làm lượt dựng chậm / Three reasons for a slow build
mkdir -p team
printf 'express\nzod\npg\n' > team/list.txt
echo "team page" > team/readme.txt
cat > team/fetch.sh <<'TXT'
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
cat > team/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG JOB
COPY . /src
RUN cp /src/list.txt /src/fetch.sh / && sh /fetch.sh
LABEL job=$JOB
CMD ["ls", "/lib-app"]
DOCKER
