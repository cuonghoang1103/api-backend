#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Container dừng rất chậm mà nhóm đang kêu / The container that is slow to stop
docker run -d --name dkp-c15a-slow --label dkp.lab=c15a alpine:3.20 sleep 1d
docker ps --filter name=dkp-c15a
