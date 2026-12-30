#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Lượt xuất đã xong còn giữ tệp kết quả, và một bản demo đang chạy / A finished export and a running demo
docker run -d --name dkp-c35a-export --label dkp.lab=c35a alpine:3.20 sh -c 'dd if=/dev/zero of=/tmp/result.bin bs=1k count=32'
docker run -d --name dkp-c35a-demo --label dkp.lab=c35a alpine:3.20 sleep 1d
docker wait dkp-c35a-export
