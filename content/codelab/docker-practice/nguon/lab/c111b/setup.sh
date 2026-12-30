#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c111b)" ]; then
  echo "Đã có thứ mang tên dkp-c111b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c111b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Đồng hồ đo đang chạy, chưa có chính sách restart / The meter is running, without a restart policy
docker run -d --name dkp-c111b-meter --label dkp.lab=c111b alpine:3.20 sh -c 'n=0; while true; do n=$((n+1)); echo reading $n; sleep 2; done'
docker inspect dkp-c111b-meter -f '{{.Id}} {{.State.StartedAt}}' > before.txt
