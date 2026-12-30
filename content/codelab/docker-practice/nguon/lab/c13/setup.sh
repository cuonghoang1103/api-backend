#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Lượt sao lưu đêm qua của Thu / Thu's backup from last night
docker run -d --name dkp-c13-backup --label dkp.lab=c13 alpine:3.20 sh -c 'cp /data/orders.csv /tmp/; echo finished'
docker wait dkp-c13-backup
docker ps -a --filter name=dkp-c13
