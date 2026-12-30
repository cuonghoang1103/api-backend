#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Một container đã xong việc, một container đang chạy / One finished, one still running
docker run -d --name dkp-c35-old --label dkp.lab=c35 alpine:3.20 sh -c 'dd if=/dev/zero of=/tmp/cache bs=1M count=20'
docker run -d --name dkp-c35-web --label dkp.lab=c35 alpine:3.20 sleep 1d
docker wait dkp-c35-old
docker ps -a --size --filter name=dkp-c35
