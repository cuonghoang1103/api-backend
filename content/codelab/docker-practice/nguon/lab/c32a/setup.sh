#!/usr/bin/env bash
set -eu
# 1. Hai ảnh bài này cần / The two images this lab needs
for anh in alpine:3.20 nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
# 2. v1 chạy tốt. latest là bản mới bị lỗi, và đang được dùng / v1 is good, latest is the broken one in use
docker tag alpine:3.20 dkp-c32a:v1
docker tag nginx:1.27-alpine dkp-c32a:latest
docker run -d --name dkp-c32a-app --label dkp.lab=c32a dkp-c32a:latest sleep 1d
