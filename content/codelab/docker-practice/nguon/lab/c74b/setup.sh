#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c74b)$(docker volume ls -q --filter name=dkp-c74b)$(docker network ls -q --filter name=dkp-c74b)" ]; then
  echo "Đã có thứ mang tên dkp-c74b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c74b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Ứng dụng có thư mục /keys trong RAM / The app has a folder /keys in memory
docker run -d --name dkp-c74b-app --label dkp.lab=c74b --tmpfs /keys:size=1m,mode=0700 alpine:3.20 sleep 1d
# 3. Khoá giả để tập / A fake key to practise with
echo not-a-real-key > sample.key
