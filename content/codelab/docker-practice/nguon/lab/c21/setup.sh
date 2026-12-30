#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Trang của Vân, chạy thiếu cổng / Vân's site, started without a port
docker run -d --name dkp-c21-site --label dkp.lab=c21 nginx:1.27-alpine
docker ps --filter name=dkp-c21
