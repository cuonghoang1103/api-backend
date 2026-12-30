#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c122a)" ]; then
  echo "Đã có thứ mang tên dkp-c122a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c122a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Script giao hàng soạn trên máy Windows, có quyền chạy / A shipping script written on Windows, it may be executed
printf '#!/bin/sh\r\necho shipped\r\n' > send.sh
chmod +x send.sh
docker run --name dkp-c122a-old --label dkp.lab=c122a -v "$PWD/send.sh:/send.sh:ro" alpine:3.20 /send.sh > launch.txt 2>&1 || true
cat launch.txt
