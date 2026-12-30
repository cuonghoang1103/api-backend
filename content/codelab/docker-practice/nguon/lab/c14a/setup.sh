#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Nginx vừa bật, chưa ai sửa gì / A fresh nginx, nobody has edited it
docker run -d --name dkp-c14a-web --label dkp.lab=c14a nginx:1.27-alpine
sleep 3
docker ps --filter name=dkp-c14a
