#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Container vừa xuất xong orders.csv / A container that just wrote orders.csv
docker run -d --name dkp-c23a-batch -w /app --label dkp.lab=c23a alpine:3.20 sh -c 'printf "id,total\n1,120\n2,85\n" > orders.csv; sleep 1d'
docker ps --filter name=dkp-c23a
