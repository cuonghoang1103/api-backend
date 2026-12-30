#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c111a)" ]; then
  echo "Đã có thứ mang tên dkp-c111a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c111a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Lượt đầu của việc đổi tệp, chạy không có chính sách restart / The first run of the converter, without a restart policy
docker run --name dkp-c111a-first --label dkp.lab=c111a alpine:3.20 sh -c 'echo convert; exit 7' || echo "exit code $?"
