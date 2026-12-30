#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Chạy báo cáo lần đầu, xong việc thì container tự dừng / First run, the container stops by itself
docker run --name dkp-c11a-report --label dkp.lab=c11a alpine:3.20 echo "report sent"
docker ps -a --filter name=dkp-c11a
