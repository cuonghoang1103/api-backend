#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Lượt nhập đơn hàng bị dừng giữa chừng / An import that stopped half way
docker run -d --name dkp-c22a-import --label dkp.lab=c22a alpine:3.20 sh -c 'for i in 1 2 3 4 5 6 7; do echo "batch $i ok"; done; sleep 1; echo "batch 8: customer_id is empty" >&2; exit 1'
docker wait dkp-c22a-import
