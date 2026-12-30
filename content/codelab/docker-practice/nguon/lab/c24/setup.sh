#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Bản chạy thử của Loan / Loan's trial container
docker run -d --name dkp-c24-trial -e MODE=trial --label dkp.lab=c24 alpine:3.20 sleep 1d
docker ps --filter name=dkp-c24
