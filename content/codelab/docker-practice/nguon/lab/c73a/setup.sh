#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c73a)$(docker volume ls -q --filter name=dkp-c73a)$(docker network ls -q --filter name=dkp-c73a)" ]; then
  echo "Đã có thứ mang tên dkp-c73a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c73a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Ứng dụng đọc rules/day, tệp này được gắn riêng lẻ / The app reads rules/day, mounted as a single file
mkdir -p rules
echo old > rules/day
docker run -d --name dkp-c73a-app --label dkp.lab=c73a -v "$PWD/rules/day:/rules/day:ro" alpine:3.20 sleep 1d
# 3. Có người cập nhật tệp bằng mv / Somebody updates the file with mv
echo new > rules/next
mv rules/next rules/day
