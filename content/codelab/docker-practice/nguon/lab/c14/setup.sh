#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Bản xem thử của Lan, khẩu hiệu nằm ở /tmp/banner.txt / Lan's preview
docker run -d --name dkp-c14-lan --label dkp.lab=c14 alpine:3.20 sh -c 'echo "Free shipping" > /tmp/banner.txt; sleep 1d'
docker ps --filter name=dkp-c14
