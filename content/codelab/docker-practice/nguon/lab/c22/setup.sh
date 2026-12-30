#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Ba container, một cái đang giữ nhiều RAM / Three containers, one holds a lot of RAM
docker run -d --name dkp-c22-api --label dkp.lab=c22 alpine:3.20 sleep 1d
docker run -d --name dkp-c22-cron --label dkp.lab=c22 alpine:3.20 sleep 1d
docker run -d --name dkp-c22-worker --label dkp.lab=c22 alpine:3.20 sh -c 'dd if=/dev/zero of=/dev/shm/cache bs=1M count=60; sleep 1d'
docker ps --filter name=dkp-c22
