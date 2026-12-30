#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Container của Ngân, tự chạy lại tối đa 5 lần / Ngân's container, at most 5 retries
docker run -d --name dkp-c25-api --restart on-failure:5 --label dkp.lab=c25 alpine:3.20 sleep 1d
docker ps --filter name=dkp-c25
