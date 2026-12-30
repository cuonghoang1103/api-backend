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
# 2. Chạy container từ latest, rồi latest chuyển sang ảnh khác / Run from latest, then latest moves on
docker tag alpine:3.20 dkp-c32:latest
docker run -d --name dkp-c32-api --label dkp.lab=c32 dkp-c32:latest sleep 1d
docker tag nginx:1.27-alpine dkp-c32:latest
