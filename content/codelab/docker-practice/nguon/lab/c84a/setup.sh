#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c84a)$(docker volume ls -q --filter name=dkp-c84a)$(docker network ls -q --filter name=dkp-c84a)" ]; then
  echo "Đã có thứ mang tên dkp-c84a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c84a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hàng đợi chỉ cho xem trạng thái ở 127.0.0.1:9000 của chính nó
#    The queue shows its state only on its own 127.0.0.1:9000
docker run -d --name dkp-c84a-queue --label dkp.lab=c84a alpine:3.20 nc -lk -s 127.0.0.1 -p 9000 -e echo waiting=7
