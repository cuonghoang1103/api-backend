#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Script thiếu dòng đầu, chép vào container rồi chạy / A script without its first line
echo 'echo "hello from the container"' > hello.sh
chmod +x hello.sh
docker create --name dkp-c34a-hello --label dkp.lab=c34a alpine:3.20 /hello.sh
docker cp hello.sh dkp-c34a-hello:/hello.sh
docker start -a dkp-c34a-hello || true
