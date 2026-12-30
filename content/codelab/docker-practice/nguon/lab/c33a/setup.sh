#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Tên gõ nhầm shop thành shpo / The team name is misspelled as shpo
docker tag alpine:3.20 dkp-c33a.example:5000/shpo/web:1.0
docker images --filter 'reference=dkp-c33a.example:5000/*/*'
