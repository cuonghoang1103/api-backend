#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c121a)" ]; then
  echo "Đã có thứ mang tên dkp-c121a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c121a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Công cụ đếm kích thước tệp, lượt chạy đầu tiên bị hỏng / A tool that counts bytes in a file, the first run fails
docker run --name dkp-c121a-tally --label dkp.lab=c121a alpine:3.20 wcc -c /etc/hostname > launch.txt 2>&1 || true
echo "The run is over, its messages are in launch.txt"
