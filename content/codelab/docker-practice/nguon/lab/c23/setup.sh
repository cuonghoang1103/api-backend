#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Trang web đang chạy ở cổng 28231 / A site running on port 28231
docker run -d --name dkp-c23-web -p 127.0.0.1:28231:80 --label dkp.lab=c23 nginx:1.27-alpine
docker container inspect dkp-c23-web --format '{{.Id}}' > id.txt
docker ps --filter name=dkp-c23
