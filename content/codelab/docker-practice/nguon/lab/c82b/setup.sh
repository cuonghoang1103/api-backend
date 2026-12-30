#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
for anh in nginx:1.27-alpine alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c82b)$(docker volume ls -q --filter name=dkp-c82b)$(docker network ls -q --filter name=dkp-c82b)" ]; then
  echo "Đã có thứ mang tên dkp-c82b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c82b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bản dùng thử cũ đang giữ cổng 28221 / An old trial holds port 28221
docker run -d --name dkp-c82b-trial --label dkp.lab=c82b -p 127.0.0.1:28221:80 alpine:3.20 sleep 1d
# 3. Trang thật không giành được cổng. Lỗi ở đây là chủ ý / The real site cannot get the port. This error is on purpose
docker run -d --name dkp-c82b-shop --label dkp.lab=c82b -p 127.0.0.1:28221:80 nginx:1.27-alpine || true
