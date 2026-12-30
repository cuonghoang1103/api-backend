#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c73b)$(docker volume ls -q --filter name=dkp-c73b)$(docker network ls -q --filter name=dkp-c73b)" ]; then
  echo "Đã có thứ mang tên dkp-c73b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c73b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một lượt chạy bằng root để lại tệp trong out / A run as root leaves a file in out
mkdir -p out
docker run --rm --name dkp-c73b-first --label dkp.lab=c73b -v "$PWD/out:/out" alpine:3.20 sh -c 'echo June > /out/june.txt'
