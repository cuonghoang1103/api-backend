#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c71a)$(docker volume ls -q --filter name=dkp-c71a)$(docker network ls -q --filter name=dkp-c71a)" ]; then
  echo "Đã có thứ mang tên dkp-c71a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c71a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bản cũ của công cụ hoá đơn, đang chạy / The old version of the billing tool, running
docker volume create --label dkp.lab=c71a dkp-c71a-box
docker run -d --name dkp-c71a-old --label dkp.lab=c71a -v dkp-c71a-box:/box alpine:3.20 sleep 1d
docker exec dkp-c71a-old sh -c 'echo 1042 > /box/last-invoice; echo draft > /note'
