#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Script thiếu cấu hình, cứ lỗi rồi chạy lại / A script that keeps failing and restarting
docker run -d --name dkp-c25a-report --restart on-failure --label dkp.lab=c25a alpine:3.20 sh -c 'echo "CONFIG_URL is not set"; exit 1'
sleep 3
docker ps -a --filter name=dkp-c25a
