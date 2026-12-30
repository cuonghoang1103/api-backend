#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
for anh in alpine:3.20 nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c45a)$(docker images -q --filter 'reference=dkp-c45a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c45a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c45a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục cafe của lần trước được đổi tên, không bị xoá / An older cafe folder is renamed, not deleted
[ ! -e cafe ] || mv cafe "cafe-cu-$(date +%H%M%S)"
# 2. Dockerfile chép cả nguồn lẫn bản nháp ra trang web / The recipe publishes sources and drafts
mkdir -p cafe
printf 'latte 45000\nespresso 35000\n' > cafe/menu.txt
echo "raise prices in March" > cafe/draft-notes.txt
cat > cafe/build.sh <<'TXT'
#!/bin/sh
# menu.txt -> dist/index.html
set -eu
mkdir -p dist
{ echo "<h1>Menu</h1>"; sed 's/.*/<p>&<\/p>/' menu.txt; } > dist/index.html
TXT
cat > cafe/Dockerfile <<'DOCKER'
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html
COPY . .
RUN sh build.sh && cp dist/index.html .
DOCKER
docker build --label dkp.lab=c45a -q -t dkp-c45a:old cafe
