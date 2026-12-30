#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Một container bị tạm dừng, một container mới tạo / One paused, one only created
docker run -d --name dkp-c13a-api --label dkp.lab=c13a alpine:3.20 sleep 1d
docker pause dkp-c13a-api
docker create --name dkp-c13a-worker --label dkp.lab=c13a alpine:3.20 sleep 1d
docker ps -a --filter name=dkp-c13a
