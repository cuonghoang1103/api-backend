#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Tệp biến môi trường có dấu nháy, và container đọc nó / The env file and the container that reads it
echo 'MODE="demo"' > vars.txt
docker run -d --name dkp-c24a-app --env-file vars.txt --label dkp.lab=c24a alpine:3.20 sleep 1d
docker ps --filter name=dkp-c24a
